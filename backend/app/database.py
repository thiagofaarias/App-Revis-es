"""
Camada de acesso a dados (conceito de prova: ORM e abstração de banco).

Por que uma camada de abstração?
- O código da aplicação nunca fala SQL "na mão" com um banco específico.
  Ele fala com o SQLAlchemy (um ORM — Object-Relational Mapper), que traduz
  objetos Python em linhas de tabela. Isso permite trocar o SGBD por baixo
  sem reescrever a aplicação — exatamente o que a variável de ambiente
  DATABASE_URL faz aqui: por padrão usamos SQLite (arquivo único, zero
  configuração), mas basta exportar DATABASE_URL=postgresql://... para
  rodar em PostgreSQL (útil no deploy online, ex.: Render/Railway).

Conceitos do edital que aparecem neste arquivo:
- ORM (SQLAlchemy), pool de conexões, sessão por requisição (Unit of Work),
  injeção de dependência (FastAPI Depends).
"""
import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Diretório de dados: criado automaticamente para o arquivo SQLite não falhar
# na primeira execução (em produção com PostgreSQL este diretório é ignorado).
DATA_DIR = Path(os.environ.get("DATA_DIR", Path(__file__).resolve().parent.parent / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# DATABASE_URL é o "contrato" de portabilidade: SQLite local por padrão,
# PostgreSQL (ou outro SGBD suportado pelo SQLAlchemy) via variável de ambiente.
DATABASE_URL = os.environ.get("DATABASE_URL", f"sqlite:///{DATA_DIR / 'estudo.db'}")

# SQLite exige connect_args especial porque, por padrão, ele restringe o uso
# da conexão à thread que a criou — e o FastAPI atende requisições em threads
# diferentes. Outros bancos (PostgreSQL) não precisam desse ajuste.
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

# sessionmaker: fábrica de sessões. Cada requisição HTTP ganha a sua própria
# sessão (padrão Unit of Work) — as mudanças só viram commit no fim, juntas.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Classe-base declarativa: toda tabela do sistema herda dela."""


def get_db():
    """
    Dependência do FastAPI (injeção de dependência): abre uma sessão no início
    da requisição e garante o fechamento no fim, mesmo se houver exceção.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
