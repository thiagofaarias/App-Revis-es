"""
Dashboard: um único GET agrega tudo que a tela inicial mostra.

Decisão de arquitetura: em vez de a UI fazer 5 chamadas, a API expõe um
endpoint de agregação (padrão BFF — Backend For Frontend, termo do edital!).
Menos round-trips, tela inicial instantânea.
"""
from __future__ import annotations

from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Bloco, Classificacao, Conceito, PontoCego, Questao, RegistroErro
from .concursos import get_concurso_ativo

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

# Acima deste percentual de BONUS nos últimos 30 dias, a fonte de questões
# do usuário provavelmente está miscalibrada para a banca-alvo.
LIMIAR_ALERTA_BONUS = 30.0


@router.get("")
def dashboard(db: Session = Depends(get_db)):
    concurso = get_concurso_ativo(db)
    hoje = date.today()

    # --- Contagem regressiva -------------------------------------------------
    dias_restantes = (concurso.data_prova - hoje).days if concurso.data_prova else None

    # --- Revisões de hoje (conceitos vencidos; pontos cegos fixados no topo) -
    conceitos_vencidos = (
        db.query(Conceito)
        .join(Bloco)
        .filter(Bloco.concurso_id == concurso.id, Conceito.proxima_revisao <= hoje)
        .all()
    )
    pontos_cegos = (
        db.query(PontoCego)
        .join(Conceito, PontoCego.conceito_id == Conceito.id)
        .join(Bloco)
        .filter(Bloco.concurso_id == concurso.id, PontoCego.resolvido.is_(False))
        .all()
    )
    ids_cegos = {pc.conceito_id for pc in pontos_cegos}
    conceitos_vencidos.sort(key=lambda c: (c.id not in ids_cegos, c.proxima_revisao or hoje))

    # --- Razão NIVEL_PROVA × BONUS (últimos 30 dias) -------------------------
    corte = hoje - timedelta(days=30)
    questoes_30d = (
        db.query(Questao)
        .filter(Questao.concurso_id == concurso.id, Questao.data_registro >= corte)
        .all()
    )
    n_prova = sum(1 for q in questoes_30d if q.classificacao == Classificacao.NIVEL_PROVA.value)
    n_bonus = len(questoes_30d) - n_prova
    pct_bonus = round(100 * n_bonus / len(questoes_30d), 1) if questoes_30d else 0.0

    # --- Distribuições (por bloco e por categoria) ---------------------------
    blocos = db.query(Bloco).filter(Bloco.concurso_id == concurso.id).all()
    erros = (
        db.query(RegistroErro)
        .join(Questao, RegistroErro.questao_id == Questao.id)
        .filter(Questao.concurso_id == concurso.id)
        .all()
    )
    questao_por_id = {q.id: q for q in db.query(Questao).filter(Questao.concurso_id == concurso.id).all()}
    por_bloco: dict[int, int] = {}
    por_categoria: dict[str, int] = {}
    for e in erros:
        q = questao_por_id.get(e.questao_id)
        if q:
            por_bloco[q.bloco_id] = por_bloco.get(q.bloco_id, 0) + 1
        por_categoria[e.categoria] = por_categoria.get(e.categoria, 0) + 1

    return {
        "concurso": {
            "id": concurso.id,
            "nome": concurso.nome,
            "banca_alvo": concurso.banca_alvo,
            "data_prova": concurso.data_prova.isoformat() if concurso.data_prova else None,
            "dias_restantes": dias_restantes,
        },
        "revisoes_hoje": [
            {
                "id": c.id,
                "nome": c.nome,
                "bloco": c.bloco.nome,
                "link_material": c.link_material,
                "status": c.status,
                "intervalo_atual_dias": c.intervalo_atual_dias,
                "total_erros": c.total_erros,
                "ponto_cego": c.id in ids_cegos,
            }
            for c in conceitos_vencidos
        ],
        "pontos_cegos": [
            {
                "id": pc.id,
                "conceito_id": pc.conceito_id,
                "conceito": pc.conceito.nome,
                "bloco": pc.conceito.bloco.nome,
                "categoria": pc.categoria,
                "ocorrencias": pc.ocorrencias,
                "confirmado_em": pc.confirmado_em.isoformat(),
            }
            for pc in pontos_cegos
        ],
        "razao_30d": {
            "nivel_prova": n_prova,
            "bonus": n_bonus,
            "pct_bonus": pct_bonus,
            "alerta": pct_bonus > LIMIAR_ALERTA_BONUS,
            "banca_alvo": concurso.banca_alvo,
        },
        "erros_por_bloco": [
            {"bloco": b.nome, "peso": b.peso, "total": por_bloco.get(b.id, 0)}
            for b in blocos
            if por_bloco.get(b.id, 0) > 0
        ],
        "erros_por_categoria": [
            {"categoria": cat, "total": total} for cat, total in sorted(por_categoria.items(), key=lambda x: -x[1])
        ],
    }
