"""
Export/Import: backup completo (JSON) e relatório de erros (markdown).

Sincronização local⇄online na Fase 1 é MANUAL e explícita: exportar um
arquivo JSON num lado, importar no outro. Simples, auditável, sem conflitos
silenciosos — sync automático ficou para depois de o fluxo se provar.
O JSON é VERSIONADO (campo "versao") para futuras migrações de formato.
"""
from __future__ import annotations

import json
from datetime import date, datetime

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    Bloco,
    Conceito,
    Concurso,
    PontoCego,
    Questao,
    RegistroErro,
    TermoEdital,
)
from .concursos import get_concurso_ativo

router = APIRouter(prefix="/api/backup", tags=["backup"])

VERSAO_BACKUP = 1

# Ordem importa: pais antes dos filhos (integridade referencial no import).
_TABELAS = [Concurso, Bloco, TermoEdital, Conceito, Questao, RegistroErro, PontoCego]
_NOMES = ["concursos", "blocos", "termos_edital", "conceitos", "questoes", "registros_erro", "pontos_cegos"]


def _linha_para_dict(obj) -> dict:
    """Serializa uma linha ORM em dict JSON-compatível (datas → ISO 8601)."""
    out = {}
    for coluna in obj.__table__.columns:
        valor = getattr(obj, coluna.name)
        out[coluna.name] = valor.isoformat() if isinstance(valor, date) else valor
    return out


@router.get("/export")
def exportar(db: Session = Depends(get_db)):
    """Banco inteiro em um único JSON — todos os concursos e históricos."""
    dados = {"versao": VERSAO_BACKUP, "exportado_em": datetime.now().isoformat()}
    for modelo, nome in zip(_TABELAS, _NOMES):
        dados[nome] = [_linha_para_dict(linha) for linha in db.query(modelo).all()]
    return dados


@router.post("/import")
async def importar(arquivo: UploadFile, db: Session = Depends(get_db)):
    """
    Restaura o banco a partir de um backup. SUBSTITUI tudo (a UI avisa antes):
    import é restauração, não merge — merge automático esconde conflitos.
    """
    try:
        dados = json.loads((await arquivo.read()).decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise HTTPException(status_code=422, detail="Arquivo não é um JSON válido.")
    if dados.get("versao") != VERSAO_BACKUP:
        raise HTTPException(status_code=422, detail="Versão de backup não suportada.")

    # Apaga na ordem inversa (filhos antes dos pais) e recria preservando IDs.
    for modelo in reversed(_TABELAS):
        db.query(modelo).delete()
    colunas_data = {"data_prova", "data_registro", "data", "proxima_revisao", "confirmado_em"}
    for modelo, nome in zip(_TABELAS, _NOMES):
        for linha in dados.get(nome, []):
            registro = {
                k: (date.fromisoformat(v) if k in colunas_data and v else v)
                for k, v in linha.items()
                if k in {c.name for c in modelo.__table__.columns}
            }
            db.add(modelo(**registro))
    db.commit()
    return {"ok": True, "mensagem": "Backup restaurado com sucesso."}


@router.get("/erros-recorrentes.md", response_class=PlainTextResponse)
def exportar_markdown(db: Session = Depends(get_db)):
    """
    Exporta a tabela de erros no formato do `erros-recorrentes.md` do
    sistema de memória do Cowork: data · bloco · conceito · categoria ·
    descrição · status.
    """
    concurso = get_concurso_ativo(db)
    registros = (
        db.query(RegistroErro)
        .join(Questao, RegistroErro.questao_id == Questao.id)
        .filter(Questao.concurso_id == concurso.id)
        .order_by(RegistroErro.data.desc(), RegistroErro.id.desc())
        .all()
    )
    linhas = [
        f"# Erros recorrentes — {concurso.nome}",
        "",
        "| Data | Bloco | Conceito | Categoria | Descrição | Status |",
        "|------|-------|----------|-----------|-----------|--------|",
    ]
    for r in registros:
        conceito = r.conceito
        linhas.append(
            f"| {r.data.isoformat()} | {conceito.bloco.nome} | {conceito.nome} "
            f"| {r.categoria} | {r.descricao_curta or '—'} | {conceito.status} |"
        )
    return "\n".join(linhas) + "\n"
