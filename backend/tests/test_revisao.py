"""
Testes unitários do algoritmo de revisão espaçada (2 → 4 → 8 → 16 → consolidado).
"""
import sys
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.models import Conceito, StatusConceito
from app.revisao import agendar_por_erro, revisar

HOJE = date(2026, 6, 1)


def novo_conceito() -> Conceito:
    return Conceito(bloco_id=1, nome="Teste", intervalo_atual_dias=0, total_erros=0)


def test_primeiro_erro_agenda_em_2_dias():
    """Critério de aceite 4: conceito errado hoje → fila daqui a 2 dias."""
    c = novo_conceito()
    proxima = agendar_por_erro(c, hoje=HOJE)
    assert proxima == HOJE + timedelta(days=2)
    assert c.intervalo_atual_dias == 2
    assert c.total_erros == 1
    assert c.status == StatusConceito.A_REVISAR.value


def test_lembrei_dobra_o_intervalo_ate_consolidar():
    c = novo_conceito()
    agendar_por_erro(c, hoje=HOJE)
    for esperado in (4, 8, 16):
        revisar(c, lembrei=True, hoje=HOJE)
        assert c.intervalo_atual_dias == esperado
        assert c.proxima_revisao == HOJE + timedelta(days=esperado)
        assert c.status == StatusConceito.EM_REVISAO.value
    # Sucesso aos 16 dias → CONSOLIDADO, sai da fila.
    revisar(c, lembrei=True, hoje=HOJE)
    assert c.status == StatusConceito.CONSOLIDADO.value
    assert c.proxima_revisao is None


def test_nao_lembrei_volta_para_2_dias_e_soma_erro():
    c = novo_conceito()
    agendar_por_erro(c, hoje=HOJE)
    revisar(c, lembrei=True, hoje=HOJE)  # 4 dias
    revisar(c, lembrei=False, hoje=HOJE)
    assert c.intervalo_atual_dias == 2
    assert c.proxima_revisao == HOJE + timedelta(days=2)
    assert c.total_erros == 2
    assert c.status == StatusConceito.A_REVISAR.value


def test_novo_erro_reabre_conceito_consolidado():
    """Consolidação não é eterna: novo erro reinicia o ciclo em 2 dias."""
    c = novo_conceito()
    c.status = StatusConceito.CONSOLIDADO.value
    c.intervalo_atual_dias = 16
    agendar_por_erro(c, hoje=HOJE)
    assert c.status == StatusConceito.A_REVISAR.value
    assert c.intervalo_atual_dias == 2
