"""
Ponto de entrada da aplicação (conceito de prova: API REST com FastAPI).

Arquitetura em camadas:
  main.py (composição) → routers/ (HTTP) → calibrador/revisao/seed (domínio)
  → models.py (ORM) → database.py (infra).
Cada camada só conhece a de baixo — trocar a UI ou o banco não toca o domínio.

Sobre migrações: o MVP usa `Base.metadata.create_all`, que CRIA tabelas que
não existem mas NÃO altera tabelas existentes. Em produção/evolução de schema
a ferramenta certa é o Alembic (equivalente Python do Flyway/Liquibase — dois
termos do edital!), que versiona o schema em scripts incrementais.

Deploy: este mesmo processo serve a API (/api/...) e o build estático do
frontend (frontend/dist), então um único host gratuito (Render/Railway/Fly)
roda o sistema inteiro sem CORS entre domínios.
"""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .database import Base, SessionLocal, engine
from .routers import backup, conceitos, concursos, dashboard, erros
from .seed import seed_inicial

app = FastAPI(title="Estudo Error-Driven", version="1.0.0")

# CORS: necessário apenas no modo desenvolvimento (Vite em :5173 falando com
# a API em :8000). Em produção o backend serve o frontend — mesma origem.
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(concursos.router)
app.include_router(erros.router)
app.include_router(conceitos.router)
app.include_router(dashboard.router)
app.include_router(backup.router)


@app.get("/api/health")
def health():
    """Endpoint de saúde — usado por orquestradores (Docker, Render) e testes."""
    return {"status": "ok"}


@app.on_event("startup")
def ao_iniciar():
    """Cria as tabelas e, se o banco estiver vazio, importa o perfil seed."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_inicial(db)
    finally:
        db.close()


# Servir o build do frontend (produção). O html=True faz o fallback para
# index.html — necessário para SPA. Em dev este diretório não existe e o
# frontend roda separado no Vite.
FRONTEND_DIST = Path(os.environ.get("FRONTEND_DIST", Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"))
if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=FRONTEND_DIST, html=True), name="frontend")
