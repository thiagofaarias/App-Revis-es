"""
Algoritmo de revisão espaçada — simples e transparente, de propósito.

Por que NÃO usar o SM-2 completo (Anki)? Porque o usuário precisa CONFIAR e
PREVER o sistema (requisito TDAH: zero burocracia, zero caixa-preta). A regra
cabe numa frase: errou → revisa em 2 dias; lembrou → intervalo dobra
(2 → 4 → 8 → 16); lembrou aos 16 → CONSOLIDADO; esqueceu → volta para 2 dias.

A revisão é agendada sobre CONCEITOS, nunca sobre questões: a questão é só o
sintoma; o conceito é a causa. Erros classificados como BONUS não agendam
nada (apenas ficam registrados para estatística).
"""


from datetime import date, timedelta
from typing import Optional

from .models import Conceito, StatusConceito

INTERVALO_INICIAL_DIAS = 2
INTERVALO_CONSOLIDACAO_DIAS = 16


def agendar_por_erro(conceito: Conceito, hoje: Optional[date] = None) -> date:
    """
    Chamado quando um NOVO erro NIVEL_PROVA é registrado no conceito.
    Qualquer erro novo reinicia o ciclo: revisão em 2 dias. Um conceito
    CONSOLIDADO que volta a gerar erro é "reaberto" — consolidação não é
    para sempre, é até a próxima evidência em contrário.
    """
    hoje = hoje or date.today()
    conceito.total_erros = (conceito.total_erros or 0) + 1
    conceito.intervalo_atual_dias = INTERVALO_INICIAL_DIAS
    conceito.proxima_revisao = hoje + timedelta(days=INTERVALO_INICIAL_DIAS)
    conceito.status = StatusConceito.A_REVISAR.value
    return conceito.proxima_revisao


def revisar(conceito: Conceito, lembrei: bool, hoje: Optional[date] = None) -> None:
    """
    Processa o clique "Lembrei" / "Não lembrei" da fila de revisões.

    - Lembrei no intervalo 16 → CONSOLIDADO (sai da fila).
    - Lembrei antes disso   → intervalo dobra, reagenda.
    - Não lembrei           → volta para 2 dias e conta +1 erro no conceito.
    """
    hoje = hoje or date.today()
    if lembrei:
        if (conceito.intervalo_atual_dias or 0) >= INTERVALO_CONSOLIDACAO_DIAS:
            conceito.status = StatusConceito.CONSOLIDADO.value
            conceito.proxima_revisao = None
        else:
            novo = max(conceito.intervalo_atual_dias or 0, 1) * 2
            conceito.intervalo_atual_dias = min(novo, INTERVALO_CONSOLIDACAO_DIAS)
            conceito.proxima_revisao = hoje + timedelta(days=conceito.intervalo_atual_dias)
            conceito.status = StatusConceito.EM_REVISAO.value
    else:
        conceito.total_erros = (conceito.total_erros or 0) + 1
        conceito.intervalo_atual_dias = INTERVALO_INICIAL_DIAS
        conceito.proxima_revisao = hoje + timedelta(days=INTERVALO_INICIAL_DIAS)
        conceito.status = StatusConceito.A_REVISAR.value
