"""
Importação de perfis de concurso + seed inicial.

Decisão de arquitetura: o edital é DADO, não código. Este módulo converte um
perfil JSON (validado pelo schema Pydantic `PerfilConcurso`) em linhas das
tabelas Concurso, Bloco e TermoEdital. O perfil SEFAZ-CE 2026 é apenas o
seed inicial: na primeira execução com banco vazio, ele é importado e
ativado automaticamente para o sistema já nascer utilizável.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

from sqlalchemy.orm import Session

from .models import Bloco, Concurso, TermoEdital
from .schemas import PerfilConcurso

# Diretório dos perfis: configurável via env para o Docker apontar para o
# volume correto sem mudar código.
PERFIS_DIR = Path(os.environ.get("PERFIS_DIR", Path(__file__).resolve().parent.parent.parent / "perfis"))
PERFIL_SEED = PERFIS_DIR / "sefaz-ce-2026.json"


def importar_perfil(db: Session, perfil: PerfilConcurso, ativar: bool = False) -> Concurso:
    """
    Cria um concurso completo (blocos + termos do edital) a partir de um
    perfil validado. Não altera nem apaga concursos existentes — multi-
    concurso significa conviver com o histórico, nunca substituí-lo.
    """
    concurso = Concurso(
        nome=perfil.nome,
        banca_alvo=perfil.banca_alvo,
        bancas_divergentes=perfil.bancas_divergentes,
        data_prova=perfil.data_prova,
        cargo_area=perfil.cargo_area,
        exemplos_profundidade_outro_cargo=perfil.exemplos_profundidade_outro_cargo,
        ativo=False,
        arquivado=False,
    )
    db.add(concurso)
    db.flush()  # garante concurso.id antes de criar os filhos

    for b in perfil.blocos:
        db.add(Bloco(concurso_id=concurso.id, nome=b.nome, peso=b.peso.value, grupo=b.grupo.value))
    for termo in perfil.termos_edital:
        db.add(TermoEdital(concurso_id=concurso.id, termo=termo))

    if ativar:
        ativar_concurso(db, concurso)

    db.commit()
    db.refresh(concurso)
    return concurso


def ativar_concurso(db: Session, concurso: Concurso) -> None:
    """Garante a invariante "apenas um concurso ativo por vez"."""
    db.query(Concurso).filter(Concurso.id != concurso.id).update({Concurso.ativo: False})
    concurso.ativo = True
    concurso.arquivado = False


def exportar_perfil(concurso: Concurso) -> dict:
    """Operação inversa: gera o JSON do perfil para reusar/compartilhar."""
    return {
        "nome": concurso.nome,
        "banca_alvo": concurso.banca_alvo,
        "bancas_divergentes": concurso.bancas_divergentes or [],
        "data_prova": concurso.data_prova.isoformat() if concurso.data_prova else None,
        "cargo_area": concurso.cargo_area,
        "blocos": [{"nome": b.nome, "peso": b.peso, "grupo": b.grupo} for b in concurso.blocos],
        "termos_edital": [t.termo for t in concurso.termos],
        "exemplos_profundidade_outro_cargo": concurso.exemplos_profundidade_outro_cargo or [],
    }


def seed_inicial(db: Session) -> None:
    """Primeira execução (banco vazio): importa e ativa o perfil seed."""
    if db.query(Concurso).count() > 0:
        return
    if not PERFIL_SEED.exists():
        return
    perfil = PerfilConcurso.model_validate(json.loads(PERFIL_SEED.read_text(encoding="utf-8")))
    importar_perfil(db, perfil, ativar=True)
