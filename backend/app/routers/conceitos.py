"""
Rotas de conceitos e da fila de revisão espaçada.

A revisão acontece sobre CONCEITOS: a tela "Revisões de hoje" lista os
conceitos com `proxima_revisao <= hoje`, e os botões Lembrei/Não lembrei
chamam POST /api/conceitos/{id}/revisar.
"""
from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import revisao
from ..database import get_db
from ..models import Bloco, Conceito, PontoCego
from ..schemas import ConceitoIn, ConceitoOut, ConceitoPatch, RevisarIn
from .concursos import get_concurso_ativo

router = APIRouter(prefix="/api/conceitos", tags=["conceitos"])


@router.get("", response_model=List[ConceitoOut])
def listar(q: str = "", bloco_id: Optional[int] = None, db: Session = Depends(get_db)):
    """Lista/busca conceitos do concurso ativo (alimenta o autocomplete)."""
    concurso = get_concurso_ativo(db)
    query = db.query(Conceito).join(Bloco).filter(Bloco.concurso_id == concurso.id)
    if bloco_id:
        query = query.filter(Conceito.bloco_id == bloco_id)
    if q:
        query = query.filter(Conceito.nome.ilike(f"%{q}%"))
    return query.order_by(Conceito.nome).all()


@router.post("", response_model=ConceitoOut, status_code=201)
def criar(body: ConceitoIn, db: Session = Depends(get_db)):
    bloco = db.get(Bloco, body.bloco_id)
    if not bloco:
        raise HTTPException(status_code=404, detail="Bloco não encontrado.")
    conceito = Conceito(bloco_id=body.bloco_id, nome=body.nome.strip(), link_material=body.link_material)
    db.add(conceito)
    db.commit()
    db.refresh(conceito)
    return conceito


@router.patch("/{conceito_id}", response_model=ConceitoOut)
def atualizar(conceito_id: int, body: ConceitoPatch, db: Session = Depends(get_db)):
    """PATCH = alteração parcial (ex.: só o link do material do Drive)."""
    conceito = db.get(Conceito, conceito_id)
    if not conceito:
        raise HTTPException(status_code=404, detail="Conceito não encontrado.")
    if body.link_material is not None:
        conceito.link_material = body.link_material
    if body.nome is not None and body.nome.strip():
        conceito.nome = body.nome.strip()
    db.commit()
    db.refresh(conceito)
    return conceito


@router.post("/{conceito_id}/revisar", response_model=ConceitoOut)
def revisar_conceito(conceito_id: int, body: RevisarIn, db: Session = Depends(get_db)):
    conceito = db.get(Conceito, conceito_id)
    if not conceito:
        raise HTTPException(status_code=404, detail="Conceito não encontrado.")
    revisao.revisar(conceito, lembrei=body.lembrei)
    # Lembrar com sucesso um conceito que era ponto cego encaminha a
    # resolução: ao CONSOLIDAR, marcamos os pontos cegos como resolvidos.
    if conceito.status == "CONSOLIDADO":
        db.query(PontoCego).filter(
            PontoCego.conceito_id == conceito.id, PontoCego.resolvido.is_(False)
        ).update({PontoCego.resolvido: True})
    db.commit()
    db.refresh(conceito)
    return conceito


@router.get("/revisoes-hoje")
def revisoes_hoje(db: Session = Depends(get_db)):
    """
    Fila do dia: conceitos vencidos (proxima_revisao <= hoje) do concurso
    ativo. Conceitos com ponto cego ativo são FIXADOS no topo da fila.
    """
    concurso = get_concurso_ativo(db)
    hoje = date.today()
    conceitos = (
        db.query(Conceito)
        .join(Bloco)
        .filter(Bloco.concurso_id == concurso.id, Conceito.proxima_revisao <= hoje)
        .all()
    )
    cegos = {
        pc.conceito_id
        for pc in db.query(PontoCego).filter(PontoCego.resolvido.is_(False)).all()
    }
    conceitos.sort(key=lambda c: (c.id not in cegos, c.proxima_revisao or hoje))
    return [
        {
            "id": c.id,
            "nome": c.nome,
            "bloco": c.bloco.nome,
            "link_material": c.link_material,
            "status": c.status,
            "intervalo_atual_dias": c.intervalo_atual_dias,
            "total_erros": c.total_erros,
            "proxima_revisao": c.proxima_revisao.isoformat() if c.proxima_revisao else None,
            "ponto_cego": c.id in cegos,
        }
        for c in conceitos
    ]
