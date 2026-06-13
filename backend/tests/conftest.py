"""
Fixtures de teste: banco SQLite temporário + app FastAPI com seed real.

O DATABASE_URL é definido AQUI, antes de qualquer import da aplicação
(o conftest é importado pelo pytest antes dos módulos de teste), então o
engine já nasce apontando para um banco descartável — os testes nunca tocam
os dados reais de estudo. Entre um teste e outro, as tabelas são recriadas
do zero (drop_all + create_all) para garantir isolamento.
"""
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/teste.db"

import pytest


@pytest.fixture()
def client():
    """TestClient com banco limpo + perfil SEFAZ-CE importado (seed real)."""
    from fastapi.testclient import TestClient

    from app.database import Base, engine
    from app.main import app

    Base.metadata.drop_all(bind=engine)
    # O evento de startup do app recria as tabelas e roda o seed inicial.
    with TestClient(app) as c:
        yield c
