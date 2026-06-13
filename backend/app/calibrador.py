"""
Motor de calibração — o coração do sistema.

Decide se uma questão errada vale o seu tempo (NIVEL_PROVA) ou não (BONUS),
usando APENAS dados do concurso ativo (termos do edital, bancas divergentes,
grupo do bloco). Nenhuma regra cita FCC, Cebraspe ou SEFAZ por nome: tudo
vem do banco. Trocar de concurso troca o comportamento do calibrador sem
tocar neste arquivo.

Ordem de precedência das regras (da mais forte para a mais fraca):
1. TETO PRÁTICO  — exige escrever/depurar código ou configurar ferramenta
                   → BONUS, mesmo que cite termo do edital.
2. TERMO DO EDITAL — termo nomeado no edital aparece no enunciado
                   → força NIVEL_PROVA.
3. DIMENSÃO 1 (banca) — formato certo/errado OU origem em bancas_divergentes
                   → tendência BONUS (estilo de outra banca).
4. DIMENSÃO 2 (cargo) — bloco de APOIO + usuário marcou "profundidade de
                   outro cargo" → BONUS.
5. PADRÃO — sem sinais de divergência → NIVEL_PROVA.

O usuário SEMPRE pode dar override manual na UI; o veredito é uma sugestão
fundamentada, não uma sentença.
"""


import re
from typing import List, Optional, Union

from .models import Classificacao, Concurso, DimensaoViolada, Grupo
from .schemas import Veredito

# Gabaritos típicos de questão certo/errado (estilo julgamento de item).
# É heurística de FORMATO, não de banca: o nome da banca divergente vem do
# concurso. Atenção: as letras soltas "C" e "E" NÃO entram aqui de propósito —
# em prova de múltipla escolha elas são alternativas comuns, e tratá-las como
# certo/errado classificaria errado ~40% das questões da banca-alvo.
_GABARITOS_CERTO_ERRADO = {"CERTO", "ERRADO"}


def _normalizar(texto: str) -> str:
    return (texto or "").strip().lower()


def _enunciado_contem_termo(enunciado: str, termo: str) -> bool:
    """
    Busca o termo como palavra/expressão inteira, ignorando maiúsculas.
    Usamos lookarounds (?<!\\w) e (?!\\w) em vez de \\b porque vários termos
    têm pontos e números ("OAuth 2.0", "Lei 14.133", "ISO 27001") e \\b se
    comporta mal nas bordas desses caracteres.
    """
    padrao = r"(?<!\w)" + re.escape(termo.strip()) + r"(?!\w)"
    return re.search(padrao, enunciado, flags=re.IGNORECASE) is not None


def _formato_certo_errado(enunciado: str, gabarito: str) -> bool:
    """Detecta o formato julgamento de item (certo/errado) por heurística."""
    if gabarito.strip().upper() in _GABARITOS_CERTO_ERRADO:
        return True
    return "julgue o item" in _normalizar(enunciado) or "julgue os itens" in _normalizar(enunciado)


def calibrar(
    concurso: Concurso,
    *,
    enunciado: str,
    gabarito_oficial: str = "",
    origem: str = "",
    bloco_grupo: Optional[Union[Grupo, str]] = None,
    profundidade_outro_cargo: bool = False,
    exige_pratica: bool = False,
    termos: Optional[List[str]] = None,
) -> Veredito:
    """
    Aplica as regras na ordem de precedência e devolve o veredito.

    `termos` pode ser passado explicitamente (útil nos testes); se None,
    lê os termos do edital do próprio concurso (relacionamento ORM).
    """
    if termos is None:
        termos = [t.termo for t in concurso.termos]

    # Regra 1 — TETO PRÁTICO: prática de ferramenta/código fica fora do
    # estilo de prova objetiva; permanece BONUS mesmo com termo do edital.
    if exige_pratica:
        return Veredito(
            classificacao=Classificacao.BONUS,
            dimensao_violada=DimensaoViolada.NENHUMA,
            justificativa="Exige escrever/depurar código ou configuração prática — fora do formato da prova.",
        )

    # Regra 2 — TERMO DO EDITAL: se o edital nomeia, a banca pode cobrar.
    for termo in termos:
        if termo and _enunciado_contem_termo(enunciado or "", termo):
            return Veredito(
                classificacao=Classificacao.NIVEL_PROVA,
                dimensao_violada=DimensaoViolada.NENHUMA,
                justificativa=f'Termo nomeado no edital: "{termo}" — consolidar.',
                termo_encontrado=termo,
            )

    # Regra 3 — DIMENSÃO 1 (banca): formato ou origem de banca divergente.
    bancas_divergentes = [_normalizar(b) for b in (concurso.bancas_divergentes or [])]
    origem_norm = _normalizar(origem)
    origem_divergente = any(b and b in origem_norm for b in bancas_divergentes)
    if _formato_certo_errado(enunciado or "", gabarito_oficial or "") or origem_divergente:
        motivo = "origem em banca divergente" if origem_divergente else "formato certo/errado"
        return Veredito(
            classificacao=Classificacao.BONUS,
            dimensao_violada=DimensaoViolada.D1_BANCA,
            justificativa=f"Estilo de outra banca ({motivo}) — não priorize para {concurso.banca_alvo}.",
        )

    # Regra 4 — DIMENSÃO 2 (cargo): profundidade de outro cargo em bloco de apoio.
    grupo = bloco_grupo.value if isinstance(bloco_grupo, Grupo) else bloco_grupo
    if grupo == Grupo.APOIO.value and profundidade_outro_cargo:
        return Veredito(
            classificacao=Classificacao.BONUS,
            dimensao_violada=DimensaoViolada.D2_CARGO,
            justificativa="Profundidade de outro cargo em bloco de apoio — não priorize.",
        )

    # Regra 5 — PADRÃO: sem sinais de divergência, trate como nível-prova.
    return Veredito(
        classificacao=Classificacao.NIVEL_PROVA,
        dimensao_violada=DimensaoViolada.NENHUMA,
        justificativa="Sem sinais de divergência de banca ou cargo — consolidar.",
    )
