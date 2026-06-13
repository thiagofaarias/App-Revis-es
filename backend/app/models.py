"""
Modelo de dados (conceito de prova: modelagem relacional + ORM declarativo).

Decisão de arquitetura — MULTI-CONCURSO:
Nada do SEFAZ-CE está hard-coded. Banca, blocos, termos do edital e data da
prova vivem em tabelas vinculadas a `Concurso`. Trocar de concurso = importar
um novo perfil JSON. Por isso quase toda tabela tem uma chave estrangeira
(FK) apontando para o concurso ou para algo que pertence a um concurso —
o histórico fica preservado mesmo ao arquivar.

Conceitos do edital ilustrados aqui:
- Chaves estrangeiras e integridade referencial;
- Relacionamentos 1:N (Concurso→Blocos, Bloco→Conceitos, Conceito→Erros);
- Enums armazenados como texto (portável entre SQLite e PostgreSQL);
- JSON em coluna (listas simples, como bancas divergentes).
"""
import enum
from datetime import date
from typing import List, Optional

from sqlalchemy import JSON, Boolean, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


# ---------------------------------------------------------------------------
# Enums de domínio. Usamos `str` junto com `enum.Enum` para que o valor seja
# serializado como texto puro tanto no banco quanto no JSON da API.
# ---------------------------------------------------------------------------
class Peso(str, enum.Enum):
    ALTO = "ALTO"
    MEDIO = "MEDIO"
    BAIXO = "BAIXO"


class Grupo(str, enum.Enum):
    NUCLEO = "NUCLEO"
    APOIO = "APOIO"
    GERAIS = "GERAIS"


class Classificacao(str, enum.Enum):
    NIVEL_PROVA = "NIVEL_PROVA"
    BONUS = "BONUS"


class DimensaoViolada(str, enum.Enum):
    NENHUMA = "nenhuma"
    D1_BANCA = "D1_BANCA"
    D2_CARGO = "D2_CARGO"


class StatusConceito(str, enum.Enum):
    A_REVISAR = "A_REVISAR"
    EM_REVISAO = "EM_REVISAO"
    CONSOLIDADO = "CONSOLIDADO"


class CategoriaErro(str, enum.Enum):
    PEGADINHA_EXCETO = "PEGADINHA_EXCETO"
    CONFUSAO_DE_PAR = "CONFUSAO_DE_PAR"
    LITERALIDADE_NORMA = "LITERALIDADE_NORMA"
    GESTAO_DE_TEMPO = "GESTAO_DE_TEMPO"
    NIVEL_ACIMA = "NIVEL_ACIMA"
    INTERPRETACAO = "INTERPRETACAO"


# ---------------------------------------------------------------------------
# Tabelas
# ---------------------------------------------------------------------------
class Concurso(Base):
    __tablename__ = "concursos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(200))
    banca_alvo: Mapped[str] = mapped_column(String(100))
    # Lista de bancas com estilo divergente (dado do concurso, não regra fixa
    # do código): alimenta a Dimensão 1 do calibrador.
    bancas_divergentes: Mapped[list] = mapped_column(JSON, default=list)
    data_prova: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    cargo_area: Mapped[str] = mapped_column(String(200), default="")
    # Exemplos exibidos no checkbox "profundidade de outro cargo" (Dimensão 2),
    # configuráveis por concurso via perfil JSON.
    exemplos_profundidade_outro_cargo: Mapped[list] = mapped_column(JSON, default=list)
    ativo: Mapped[bool] = mapped_column(Boolean, default=False)
    arquivado: Mapped[bool] = mapped_column(Boolean, default=False)

    # cascade="all, delete-orphan": apagar um concurso (operação rara) leva
    # junto blocos e termos — mas a UI só permite ARQUIVAR, que preserva tudo.
    blocos: Mapped[List["Bloco"]] = relationship(back_populates="concurso", cascade="all, delete-orphan")
    termos: Mapped[List["TermoEdital"]] = relationship(back_populates="concurso", cascade="all, delete-orphan")


class Bloco(Base):
    __tablename__ = "blocos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    concurso_id: Mapped[int] = mapped_column(ForeignKey("concursos.id"))
    nome: Mapped[str] = mapped_column(String(200))
    peso: Mapped[Peso] = mapped_column(String(10))
    grupo: Mapped[Grupo] = mapped_column(String(10))

    concurso: Mapped["Concurso"] = relationship(back_populates="blocos")
    conceitos: Mapped[List["Conceito"]] = relationship(back_populates="bloco")


class TermoEdital(Base):
    """
    Substitui o antigo `edital_termos.py`: os termos nomeados no edital são
    DADOS (linhas desta tabela, por concurso), não código. Editáveis pela UI.
    """
    __tablename__ = "termos_edital"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    concurso_id: Mapped[int] = mapped_column(ForeignKey("concursos.id"))
    termo: Mapped[str] = mapped_column(String(200))

    concurso: Mapped["Concurso"] = relationship(back_populates="termos")


class Conceito(Base):
    __tablename__ = "conceitos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    bloco_id: Mapped[int] = mapped_column(ForeignKey("blocos.id"))
    nome: Mapped[str] = mapped_column(String(200))
    link_material: Mapped[str] = mapped_column(String(500), default="")
    status: Mapped[StatusConceito] = mapped_column(String(20), default=StatusConceito.A_REVISAR.value)
    proxima_revisao: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    intervalo_atual_dias: Mapped[int] = mapped_column(Integer, default=0)
    total_erros: Mapped[int] = mapped_column(Integer, default=0)

    bloco: Mapped["Bloco"] = relationship(back_populates="conceitos")
    erros: Mapped[List["RegistroErro"]] = relationship(back_populates="conceito")


class Questao(Base):
    __tablename__ = "questoes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    concurso_id: Mapped[int] = mapped_column(ForeignKey("concursos.id"))
    data_registro: Mapped[date] = mapped_column(Date, default=date.today)
    origem: Mapped[str] = mapped_column(String(200), default="")
    enunciado: Mapped[str] = mapped_column(Text)
    alternativas: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    gabarito_oficial: Mapped[str] = mapped_column(String(500))
    minha_resposta: Mapped[str] = mapped_column(String(500), default="")
    bloco_id: Mapped[int] = mapped_column(ForeignKey("blocos.id"))
    conceito_id: Mapped[int] = mapped_column(ForeignKey("conceitos.id"))
    classificacao: Mapped[Classificacao] = mapped_column(String(20))
    dimensao_violada: Mapped[DimensaoViolada] = mapped_column(String(20), default=DimensaoViolada.NENHUMA.value)
    notas: Mapped[str] = mapped_column(Text, default="")


class RegistroErro(Base):
    __tablename__ = "registros_erro"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    questao_id: Mapped[int] = mapped_column(ForeignKey("questoes.id"))
    conceito_id: Mapped[int] = mapped_column(ForeignKey("conceitos.id"))
    categoria: Mapped[CategoriaErro] = mapped_column(String(30))
    descricao_curta: Mapped[str] = mapped_column(String(300), default="")
    data: Mapped[date] = mapped_column(Date, default=date.today)

    conceito: Mapped["Conceito"] = relationship(back_populates="erros")
    questao: Mapped["Questao"] = relationship()


class PontoCego(Base):
    """
    Padrão detectado automaticamente: o MESMO conceito errado pela MESMA
    categoria 2+ vezes. É o sinal mais valioso do sistema — indica um erro
    sistemático, não um acidente.
    """
    __tablename__ = "pontos_cegos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    conceito_id: Mapped[int] = mapped_column(ForeignKey("conceitos.id"))
    categoria: Mapped[CategoriaErro] = mapped_column(String(30))
    ocorrencias: Mapped[int] = mapped_column(Integer, default=2)
    confirmado_em: Mapped[date] = mapped_column(Date, default=date.today)
    resolvido: Mapped[bool] = mapped_column(Boolean, default=False)

    conceito: Mapped["Conceito"] = relationship()
