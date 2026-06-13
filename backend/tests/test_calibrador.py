"""
Testes unitários do motor de calibração (regras puras, sem banco).

Construímos um Concurso em memória (sem persistir) porque o calibrador só lê
atributos — é exatamente o benefício de manter o domínio desacoplado do ORM.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.calibrador import calibrar
from app.models import Classificacao, Concurso, DimensaoViolada

TERMOS = ["Spring Boot", "OAuth 2.0", "Lei 14.133", "Kubernetes", "COBIT 2019"]


def concurso_fcc() -> Concurso:
    return Concurso(
        nome="Teste FCC",
        banca_alvo="FCC",
        bancas_divergentes=["Cebraspe", "FGV"],
    )


def test_termo_do_edital_forca_nivel_prova():
    """Critério de aceite 2: questão com 'Spring Boot' → NIVEL_PROVA."""
    v = calibrar(
        concurso_fcc(),
        enunciado="No framework Spring Boot, a anotação @RestController...",
        gabarito_oficial="B",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.NIVEL_PROVA
    assert v.termo_encontrado == "Spring Boot"
    assert "edital" in v.justificativa.lower()


def test_termo_com_pontuacao_e_case_insensitive():
    v = calibrar(concurso_fcc(), enunciado="o fluxo authorization code do oauth 2.0 prevê...", termos=TERMOS)
    assert v.classificacao == Classificacao.NIVEL_PROVA
    assert v.termo_encontrado == "OAuth 2.0"


def test_formato_certo_errado_sugere_bonus():
    """Critério de aceite 2: questão C/E → BONUS (Dimensão 1, banca)."""
    v = calibrar(
        concurso_fcc(),
        enunciado="A normalização elimina redundâncias em qualquer caso.",
        gabarito_oficial="ERRADO",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.BONUS
    assert v.dimensao_violada == DimensaoViolada.D1_BANCA


def test_gabarito_letra_c_e_multipla_escolha_nao_e_certo_errado():
    """'C' como ALTERNATIVA (múltipla escolha) não pode disparar a Dimensão 1."""
    v = calibrar(
        concurso_fcc(),
        enunciado="Sobre o lançamento tributário, assinale a alternativa correta.",
        gabarito_oficial="C",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.NIVEL_PROVA
    assert v.dimensao_violada == DimensaoViolada.NENHUMA


def test_origem_em_banca_divergente_sugere_bonus():
    """A lista de bancas divergentes é DADO do concurso, não regra fixa."""
    v = calibrar(
        concurso_fcc(),
        enunciado="Questão sobre modelagem dimensional.",
        gabarito_oficial="C) star schema",
        origem="Tec Concursos — prova Cebraspe TCU 2024",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.BONUS
    assert v.dimensao_violada == DimensaoViolada.D1_BANCA


def test_termo_do_edital_vence_formato_de_banca():
    """Regra do edital é a mais importante: vence a Dimensão 1."""
    v = calibrar(
        concurso_fcc(),
        enunciado="Julgue o item: no Kubernetes, um Pod pode conter múltiplos contêineres.",
        gabarito_oficial="CERTO",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.NIVEL_PROVA
    assert v.termo_encontrado == "Kubernetes"


def test_teto_pratico_permanece_bonus_mesmo_com_termo():
    """Exigir escrever/depurar código é o teto: BONUS mesmo citando o edital."""
    v = calibrar(
        concurso_fcc(),
        enunciado="Escreva um Deployment do Kubernetes com 3 réplicas...",
        exige_pratica=True,
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.BONUS
    assert v.dimensao_violada == DimensaoViolada.NENHUMA


def test_profundidade_outro_cargo_em_bloco_apoio():
    """Dimensão 2 (cargo): bloco APOIO + profundidade de outro cargo → BONUS."""
    v = calibrar(
        concurso_fcc(),
        enunciado="Calcule o resultado de equivalência patrimonial na controladora...",
        bloco_grupo="APOIO",
        profundidade_outro_cargo=True,
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.BONUS
    assert v.dimensao_violada == DimensaoViolada.D2_CARGO


def test_profundidade_em_bloco_nucleo_nao_dispara_d2():
    v = calibrar(
        concurso_fcc(),
        enunciado="Questão profunda de assunto do núcleo.",
        bloco_grupo="NUCLEO",
        profundidade_outro_cargo=True,
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.NIVEL_PROVA


def test_padrao_sem_sinais_e_nivel_prova():
    v = calibrar(
        concurso_fcc(),
        enunciado="Sobre o princípio da anterioridade tributária, é correto afirmar...",
        gabarito_oficial="D",
        termos=TERMOS,
    )
    assert v.classificacao == Classificacao.NIVEL_PROVA
    assert v.dimensao_violada == DimensaoViolada.NENHUMA


def test_nao_casa_termo_no_meio_de_palavra():
    """'Git' não pode casar dentro de 'digitação' (limites de palavra)."""
    v = calibrar(
        concurso_fcc(),
        enunciado="A digitação rápida não é tema de prova.",
        termos=["Git"],
    )
    assert v.termo_encontrado is None
