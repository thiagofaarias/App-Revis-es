"""
O fluxo central: Registrar Erro.

Um único POST faz toda a cadeia (decisão de arquitetura: a API absorve a
complexidade para a UI ficar com <8 cliques):
  1. calibra a questão (veredito NIVEL_PROVA × BONUS);
  2. aplica override manual, se o usuário deu;
  3. cria Questao + RegistroErro;
  4. se NIVEL_PROVA → agenda revisão espaçada no conceito;
  5. verifica ponto cego (mesmo conceito + mesma categoria, 2+ vezes);
  6. devolve tudo que a UI precisa mostrar (agendamento, alerta, material).
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import calibrador, revisao
from ..database import get_db
from ..models import Bloco, Classificacao, Conceito, PontoCego, Questao, RegistroErro
from ..schemas import CalibrarIn, RegistrarErroIn, RegistrarErroOut, Veredito
from .concursos import get_concurso_ativo

router = APIRouter(prefix="/api", tags=["erros"])


def _calibrar(db: Session, body: CalibrarIn) -> Veredito:
    concurso = get_concurso_ativo(db)
    bloco = db.get(Bloco, body.bloco_id) if body.bloco_id else None
    return calibrador.calibrar(
        concurso,
        enunciado=body.enunciado,
        gabarito_oficial=body.gabarito_oficial,
        origem=body.origem,
        bloco_grupo=bloco.grupo if bloco else None,
        profundidade_outro_cargo=body.profundidade_outro_cargo,
        exige_pratica=body.exige_pratica,
    )


@router.post("/calibrar", response_model=Veredito)
def calibrar_preview(body: CalibrarIn, db: Session = Depends(get_db)):
    """Preview do veredito enquanto o usuário preenche (banner na UI)."""
    return _calibrar(db, body)


@router.post("/erros", response_model=RegistrarErroOut, status_code=201)
def registrar_erro(body: RegistrarErroIn, db: Session = Depends(get_db)):
    concurso = get_concurso_ativo(db)

    bloco = db.get(Bloco, body.bloco_id)
    if not bloco or bloco.concurso_id != concurso.id:
        raise HTTPException(status_code=422, detail="Bloco inválido para o concurso ativo.")

    # Conceito: usa o existente ou cria na hora (autocomplete com criação —
    # menos fricção: nunca obrigamos a sair do fluxo para cadastrar antes).
    conceito = None
    if body.conceito_id:
        conceito = db.get(Conceito, body.conceito_id)
    elif body.conceito_nome and body.conceito_nome.strip():
        nome = body.conceito_nome.strip()
        conceito = (
            db.query(Conceito)
            .filter(Conceito.bloco_id == bloco.id, Conceito.nome.ilike(nome))
            .first()
        )
        if not conceito:
            conceito = Conceito(bloco_id=bloco.id, nome=nome)
            db.add(conceito)
            db.flush()
    if not conceito:
        raise HTTPException(status_code=422, detail="Informe um conceito (existente ou novo).")

    # 1-2. Veredito automático + palavra final do usuário (override manual).
    veredito = _calibrar(db, CalibrarIn(
        enunciado=body.enunciado,
        gabarito_oficial=body.gabarito_oficial,
        origem=body.origem,
        bloco_id=body.bloco_id,
        profundidade_outro_cargo=body.profundidade_outro_cargo,
        exige_pratica=body.exige_pratica,
    ))
    classificacao_final = body.classificacao_override or veredito.classificacao

    # 3. Persistência da questão e do registro de erro.
    questao = Questao(
        concurso_id=concurso.id,
        origem=body.origem,
        enunciado=body.enunciado,
        alternativas=body.alternativas,
        gabarito_oficial=body.gabarito_oficial,
        minha_resposta=body.minha_resposta,
        bloco_id=bloco.id,
        conceito_id=conceito.id,
        classificacao=classificacao_final.value,
        dimensao_violada=veredito.dimensao_violada.value,
        notas=body.notas,
    )
    db.add(questao)
    db.flush()

    registro = RegistroErro(
        questao_id=questao.id,
        conceito_id=conceito.id,
        categoria=body.categoria.value,
        descricao_curta=body.descricao_curta,
    )
    db.add(registro)
    db.flush()

    # 4. Revisão espaçada — SÓ para NIVEL_PROVA. Erro BONUS fica registrado
    # para estatística, mas não rouba tempo de revisão.
    agendado_para = None
    if classificacao_final == Classificacao.NIVEL_PROVA:
        agendado_para = revisao.agendar_por_erro(conceito)

    # 5. Ponto cego: 2+ erros do mesmo conceito pela mesma categoria.
    ocorrencias = (
        db.query(RegistroErro)
        .filter(RegistroErro.conceito_id == conceito.id, RegistroErro.categoria == body.categoria.value)
        .count()
    )
    ponto_cego = None
    if ocorrencias >= 2:
        ponto_cego = (
            db.query(PontoCego)
            .filter(
                PontoCego.conceito_id == conceito.id,
                PontoCego.categoria == body.categoria.value,
                PontoCego.resolvido.is_(False),
            )
            .first()
        )
        if ponto_cego:
            ponto_cego.ocorrencias = ocorrencias
        else:
            ponto_cego = PontoCego(conceito_id=conceito.id, categoria=body.categoria.value, ocorrencias=ocorrencias)
            db.add(ponto_cego)
        db.flush()

    db.commit()
    db.refresh(conceito)

    return RegistrarErroOut(
        questao_id=questao.id,
        registro_id=registro.id,
        conceito=conceito,
        veredito=veredito,
        classificacao_final=classificacao_final,
        agendado_para=agendado_para,
        ponto_cego=ponto_cego,
        link_material=conceito.link_material or "",
    )
