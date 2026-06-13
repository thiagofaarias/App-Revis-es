"""
Testes de integração do fluxo completo (API + banco), cobrindo os critérios
de aceite do MVP: seed automático, registro de erro, ponto cego, fila de
revisão, export markdown e multi-concurso.
"""
from datetime import date, timedelta


def _bloco_por_nome(client, nome):
    blocos = client.get("/api/concursos/ativo/blocos").json()
    return next(b for b in blocos if nome in b["nome"])


def _registrar(client, **extras):
    base = {
        "enunciado": "Sobre o princípio da legalidade tributária...",
        "gabarito_oficial": "C",
        "minha_resposta": "A",
        "origem": "Guruja",
        "categoria": "CONFUSAO_DE_PAR",
        "descricao_curta": "Confundi legalidade com anterioridade",
    }
    base.update(extras)
    r = client.post("/api/erros", json=base)
    assert r.status_code == 201, r.text
    return r.json()


def test_seed_importa_perfil_sefaz_automaticamente(client):
    """Critério 6: sistema sobe do zero já com o perfil SEFAZ-CE ativo."""
    ativo = client.get("/api/concursos/ativo").json()
    assert "SEFAZ-CE" in ativo["nome"]
    assert ativo["banca_alvo"] == "FCC"
    blocos = client.get("/api/concursos/ativo/blocos").json()
    assert len(blocos) == 21
    termos = client.get("/api/concursos/ativo/termos").json()
    assert any(t["termo"] == "Spring Boot" for t in termos)


def test_erro_nivel_prova_agenda_revisao_em_2_dias(client):
    """Critérios 2 e 4: termo do edital → NIVEL_PROVA + agendamento."""
    bloco = _bloco_por_nome(client, "Eng. de Software")
    out = _registrar(
        client,
        enunciado="No Spring Boot, o starter web inclui o Tomcat embarcado.",
        gabarito_oficial="A",
        bloco_id=bloco["id"],
        conceito_nome="Spring Boot — starters",
    )
    assert out["classificacao_final"] == "NIVEL_PROVA"
    assert out["veredito"]["termo_encontrado"] == "Spring Boot"
    esperado = (date.today() + timedelta(days=2)).isoformat()
    assert out["agendado_para"] == esperado


def test_erro_bonus_nao_entra_na_fila(client):
    """Critério 5: erro BONUS (formato C/E) não gera agendamento."""
    bloco = _bloco_por_nome(client, "Direito Tributário")
    out = _registrar(
        client,
        enunciado="Julgue o item: a taxa pode ter base de cálculo própria de imposto.",
        gabarito_oficial="ERRADO",
        bloco_id=bloco["id"],
        conceito_nome="Taxas",
    )
    assert out["classificacao_final"] == "BONUS"
    assert out["agendado_para"] is None
    assert out["conceito"]["proxima_revisao"] is None


def test_dois_erros_mesma_categoria_geram_ponto_cego(client):
    """Critério 3: 2× CONFUSAO_DE_PAR no mesmo conceito → PontoCego no dashboard."""
    bloco = _bloco_por_nome(client, "Direito Tributário")
    out1 = _registrar(client, bloco_id=bloco["id"], conceito_nome="Legalidade tributária")
    assert out1["ponto_cego"] is None
    out2 = _registrar(client, bloco_id=bloco["id"], conceito_id=out1["conceito"]["id"])
    assert out2["ponto_cego"] is not None
    assert out2["ponto_cego"]["ocorrencias"] == 2

    dash = client.get("/api/dashboard").json()
    assert any(pc["conceito"] == "Legalidade tributária" for pc in dash["pontos_cegos"])


def test_override_manual_vence_o_calibrador(client):
    bloco = _bloco_por_nome(client, "Segurança")
    out = _registrar(
        client,
        enunciado="Conforme a ISO 27001, o SGSI deve...",
        bloco_id=bloco["id"],
        conceito_nome="ISO 27001",
        classificacao_override="BONUS",
    )
    assert out["veredito"]["classificacao"] == "NIVEL_PROVA"
    assert out["classificacao_final"] == "BONUS"
    assert out["agendado_para"] is None


def test_export_markdown_formato_erros_recorrentes(client):
    """Critério 7: markdown com colunas data·bloco·conceito·categoria·descrição·status."""
    bloco = _bloco_por_nome(client, "Nuvem")
    _registrar(client, bloco_id=bloco["id"], conceito_nome="Modelos de serviço",
               descricao_curta="Confundi PaaS com IaaS", enunciado="Sobre modelos de serviço em nuvem...")
    md = client.get("/api/backup/erros-recorrentes.md").text
    assert "| Data | Bloco | Conceito | Categoria | Descrição | Status |" in md
    assert "| Nuvem | Modelos de serviço | CONFUSAO_DE_PAR | Confundi PaaS com IaaS |" in md


def test_multi_concurso_importa_e_alterna_sem_perder_historico(client):
    """Critério 8: segundo perfil cria concurso completo; alternar preserva tudo."""
    bloco = _bloco_por_nome(client, "Direito Tributário")
    _registrar(client, bloco_id=bloco["id"], conceito_nome="Histórico SEFAZ-CE")

    perfil = {
        "nome": "SEFAZ-XX 2027",
        "banca_alvo": "Cebraspe",
        "bancas_divergentes": ["FCC"],
        "data_prova": "2027-03-01",
        "cargo_area": "TI",
        "blocos": [{"nome": "Redes", "peso": "ALTO", "grupo": "NUCLEO"}],
        "termos_edital": ["BGP", "OSPF"],
        "exemplos_profundidade_outro_cargo": [],
    }
    import io, json
    r = client.post("/api/concursos/importar",
                    files={"arquivo": ("p.json", io.BytesIO(json.dumps(perfil).encode()), "application/json")})
    assert r.status_code == 201
    novo_id = r.json()["id"]

    r = client.post(f"/api/concursos/{novo_id}/ativar")
    assert r.json()["ativo"] is True

    # Dashboard, blocos, termos e calibrador agora são do novo concurso.
    dash = client.get("/api/dashboard").json()
    assert dash["concurso"]["nome"] == "SEFAZ-XX 2027"
    assert dash["pontos_cegos"] == [] and dash["revisoes_hoje"] == []
    termos = client.get("/api/concursos/ativo/termos").json()
    assert {t["termo"] for t in termos} == {"BGP", "OSPF"}
    # No novo concurso (alvo Cebraspe), gabarito C/E NÃO é banca divergente
    # se a origem for a própria banca-alvo... mas formato segue heurística D1
    # apenas quando diverge; aqui "FCC" é a divergente:
    v = client.post("/api/calibrar", json={"enunciado": "Sobre BGP...", "origem": "prova FCC 2023"}).json()
    assert v["classificacao"] == "NIVEL_PROVA"  # termo BGP vence a origem divergente

    # Voltar ao SEFAZ-CE: histórico intacto.
    concursos = client.get("/api/concursos").json()
    sefaz = next(c for c in concursos if "SEFAZ-CE" in c["nome"])
    client.post(f"/api/concursos/{sefaz['id']}/ativar")
    md = client.get("/api/backup/erros-recorrentes.md").text
    assert "Histórico SEFAZ-CE" in md


def test_backup_export_import_roundtrip(client):
    bloco = _bloco_por_nome(client, "Nuvem")
    _registrar(client, bloco_id=bloco["id"], conceito_nome="Serverless")
    backup = client.get("/api/backup/export").json()
    assert backup["versao"] == 1 and len(backup["questoes"]) == 1

    import io, json
    r = client.post("/api/backup/import",
                    files={"arquivo": ("b.json", io.BytesIO(json.dumps(backup).encode()), "application/json")})
    assert r.status_code == 200
    md = client.get("/api/backup/erros-recorrentes.md").text
    assert "Serverless" in md
