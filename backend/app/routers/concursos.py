"""
Rotas de concursos (conceito de prova: API REST — recursos, verbos e status).

REST modela tudo como RECURSO (substantivo na URL) manipulado por VERBOS
HTTP: GET lista/lê, POST cria, PATCH altera parcialmente, DELETE remove.
Ações que mudam estado mas não são CRUD puro (ativar/arquivar) viram
sub-recursos POST — um compromisso pragmático comum em APIs reais.
"""
from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from pydantic import ValidationError
from sqlalchemy.orm import Session

from .. import seed
from ..database import get_db
from ..models import Bloco, Concurso, TermoEdital
from ..schemas import BlocoOut, ConcursoOut, PerfilConcurso, TermoIn, TermoOut

router = APIRouter(prefix="/api/concursos", tags=["concursos"])


def get_concurso_ativo(db: Session) -> Concurso:
    """Helper compartilhado: quase toda a aplicação opera sobre o ativo."""
    concurso = db.query(Concurso).filter(Concurso.ativo.is_(True)).first()
    if not concurso:
        raise HTTPException(status_code=404, detail="Nenhum concurso ativo. Importe um perfil na tela Concursos.")
    return concurso


@router.get("", response_model=list[ConcursoOut])
def listar(db: Session = Depends(get_db)):
    return db.query(Concurso).order_by(Concurso.arquivado, Concurso.id).all()


@router.get("/ativo", response_model=ConcursoOut)
def ativo(db: Session = Depends(get_db)):
    return get_concurso_ativo(db)


@router.post("/importar", response_model=ConcursoOut, status_code=201)
async def importar(arquivo: UploadFile, db: Session = Depends(get_db)):
    """
    Importa um perfil de concurso (JSON). É ASSIM que se troca de concurso:
    nenhuma linha de código muda — blocos, termos e banca chegam como dados.
    """
    try:
        dados = json.loads((await arquivo.read()).decode("utf-8"))
        perfil = PerfilConcurso.model_validate(dados)
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise HTTPException(status_code=422, detail="Arquivo não é um JSON válido.")
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=f"Perfil inválido: {e.errors()[0].get('msg', 'erro de schema')}")
    return seed.importar_perfil(db, perfil)


@router.get("/{concurso_id}/perfil")
def exportar_perfil(concurso_id: int, db: Session = Depends(get_db)):
    concurso = db.get(Concurso, concurso_id)
    if not concurso:
        raise HTTPException(status_code=404, detail="Concurso não encontrado.")
    return seed.exportar_perfil(concurso)


@router.post("/{concurso_id}/ativar", response_model=ConcursoOut)
def ativar(concurso_id: int, db: Session = Depends(get_db)):
    concurso = db.get(Concurso, concurso_id)
    if not concurso:
        raise HTTPException(status_code=404, detail="Concurso não encontrado.")
    seed.ativar_concurso(db, concurso)
    db.commit()
    db.refresh(concurso)
    return concurso


@router.post("/{concurso_id}/arquivar", response_model=ConcursoOut)
def arquivar(concurso_id: int, db: Session = Depends(get_db)):
    """Arquivar NUNCA apaga: questões, erros e conceitos ficam no banco."""
    concurso = db.get(Concurso, concurso_id)
    if not concurso:
        raise HTTPException(status_code=404, detail="Concurso não encontrado.")
    concurso.arquivado = True
    concurso.ativo = False
    db.commit()
    db.refresh(concurso)
    return concurso


# --- Blocos e termos do concurso ativo (dados que alimentam o calibrador) ---

@router.get("/ativo/blocos", response_model=list[BlocoOut])
def blocos_do_ativo(db: Session = Depends(get_db)):
    concurso = get_concurso_ativo(db)
    return db.query(Bloco).filter(Bloco.concurso_id == concurso.id).all()


@router.get("/ativo/termos", response_model=list[TermoOut])
def termos_do_ativo(db: Session = Depends(get_db)):
    concurso = get_concurso_ativo(db)
    return db.query(TermoEdital).filter(TermoEdital.concurso_id == concurso.id).order_by(TermoEdital.termo).all()


@router.post("/ativo/termos", response_model=TermoOut, status_code=201)
def adicionar_termo(body: TermoIn, db: Session = Depends(get_db)):
    """Termos do edital são editáveis pela UI (eram código; agora são dados)."""
    concurso = get_concurso_ativo(db)
    termo = TermoEdital(concurso_id=concurso.id, termo=body.termo.strip())
    db.add(termo)
    db.commit()
    db.refresh(termo)
    return termo


@router.delete("/ativo/termos/{termo_id}", status_code=204)
def remover_termo(termo_id: int, db: Session = Depends(get_db)):
    termo = db.get(TermoEdital, termo_id)
    if not termo:
        raise HTTPException(status_code=404, detail="Termo não encontrado.")
    db.delete(termo)
    db.commit()
