"""
Schemas Pydantic v2 (conceito de prova: validação de dados e contratos de API).

Por que separar `models.py` (SQLAlchemy) de `schemas.py` (Pydantic)?
- O model representa a TABELA (persistência); o schema representa o CONTRATO
  da API REST (o JSON que entra e sai). Separar as duas coisas é o padrão de
  camadas: a API pode evoluir sem mudar o banco e vice-versa.
- Pydantic valida tipos automaticamente: se o cliente mandar `peso: "ALTÍSSIMO"`,
  a requisição falha com 422 antes de tocar o banco.

`model_config = ConfigDict(from_attributes=True)` permite criar o schema
diretamente de um objeto ORM (antes chamado de "orm_mode" no Pydantic v1).
"""
from datetime import date
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field

from .models import (
    CategoriaErro,
    Classificacao,
    DimensaoViolada,
    Grupo,
    Peso,
    StatusConceito,
)


# ---------------------------------------------------------------------------
# Perfil de concurso (o arquivo JSON em perfis/) — schema documentado também
# em perfis/README.md. É o ÚNICO ponto de entrada de dados de edital.
# ---------------------------------------------------------------------------
class PerfilBloco(BaseModel):
    nome: str
    peso: Peso
    grupo: Grupo


class PerfilConcurso(BaseModel):
    nome: str
    banca_alvo: str
    bancas_divergentes: List[str] = Field(default_factory=list)
    data_prova: Optional[date] = None
    cargo_area: str = ""
    blocos: List[PerfilBloco]
    termos_edital: List[str] = Field(default_factory=list)
    exemplos_profundidade_outro_cargo: List[str] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Saída (respostas da API)
# ---------------------------------------------------------------------------
class BlocoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str
    peso: Peso
    grupo: Grupo


class TermoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    termo: str


class ConcursoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str
    banca_alvo: str
    bancas_divergentes: List[str]
    data_prova: Optional[date]
    cargo_area: str
    exemplos_profundidade_outro_cargo: List[str]
    ativo: bool
    arquivado: bool


class ConceitoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    bloco_id: int
    nome: str
    link_material: str
    status: StatusConceito
    proxima_revisao: Optional[date]
    intervalo_atual_dias: int
    total_erros: int


class PontoCegoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    conceito_id: int
    categoria: CategoriaErro
    ocorrencias: int
    confirmado_em: date
    resolvido: bool


# ---------------------------------------------------------------------------
# Calibração (preview do veredito, antes de salvar)
# ---------------------------------------------------------------------------
class CalibrarIn(BaseModel):
    enunciado: str = ""
    gabarito_oficial: str = ""
    origem: str = ""
    bloco_id: Optional[int] = None
    profundidade_outro_cargo: bool = False
    exige_pratica: bool = False


class Veredito(BaseModel):
    classificacao: Classificacao
    dimensao_violada: DimensaoViolada
    justificativa: str
    termo_encontrado: Optional[str] = None


# ---------------------------------------------------------------------------
# Registrar erro (o fluxo central — um POST único cria questão + registro,
# agenda revisão e verifica ponto cego)
# ---------------------------------------------------------------------------
class RegistrarErroIn(BaseModel):
    enunciado: str
    alternativas: Optional[str] = None
    gabarito_oficial: str
    minha_resposta: str = ""
    origem: str = ""
    bloco_id: int
    conceito_id: Optional[int] = None
    conceito_nome: Optional[str] = None
    categoria: CategoriaErro
    descricao_curta: str = ""
    notas: str = ""
    profundidade_outro_cargo: bool = False
    exige_pratica: bool = False
    classificacao_override: Optional[Classificacao] = None


class RegistrarErroOut(BaseModel):
    questao_id: int
    registro_id: int
    conceito: ConceitoOut
    veredito: Veredito
    classificacao_final: Classificacao
    agendado_para: Optional[date]
    ponto_cego: Optional[PontoCegoOut]
    link_material: str


class ConceitoIn(BaseModel):
    bloco_id: int
    nome: str
    link_material: str = ""


class ConceitoPatch(BaseModel):
    link_material: Optional[str] = None
    nome: Optional[str] = None


class RevisarIn(BaseModel):
    lembrei: bool


class TermoIn(BaseModel):
    termo: str
