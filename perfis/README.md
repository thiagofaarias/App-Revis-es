# Perfis de concurso

**O edital é dado, não código.** Cada arquivo `.json` nesta pasta descreve um
concurso completo: banca-alvo, bancas com estilo divergente, data da prova,
blocos de conteúdo com peso, termos nomeados no edital e exemplos de
"profundidade de outro cargo". Trocar de concurso = importar um novo JSON na
tela **Concursos** — sem tocar em uma linha de código.

O `sefaz-ce-2026.json` é o perfil **seed**: na primeira execução com banco
vazio, ele é importado e ativado automaticamente.

## Como criar o perfil do seu próximo concurso

1. Pegue o edital da prova que você vai fazer.
2. Copie o `sefaz-ce-2026.json` e ajuste os campos (formato abaixo).
3. Na UI, vá em **Concursos → Importar perfil de concurso (.json)** e depois
   clique em **Tornar ativo**. Dashboard, calibrador e contagem regressiva
   passam a operar sobre o novo concurso; todo o histórico do anterior fica
   preservado.

## Formato (validado pelo schema Pydantic `PerfilConcurso`)

```json
{
  "nome": "SEFAZ-CE 2026 — Auditor-Fiscal TI",
  "banca_alvo": "FCC",
  "bancas_divergentes": ["Cebraspe", "FGV"],
  "data_prova": "2026-08-01",
  "cargo_area": "Tecnologia da Informação",
  "blocos": [
    {"nome": "Governança e Contratações TIC", "peso": "ALTO", "grupo": "NUCLEO"},
    {"nome": "Direito Tributário", "peso": "MEDIO", "grupo": "APOIO"}
  ],
  "termos_edital": ["COBIT 2019", "Spring Boot", "..."],
  "exemplos_profundidade_outro_cargo": ["consolidação", "equivalência patrimonial", "econometria", "jurisprudência minuciosa"]
}
```

### Campos

| Campo | Tipo | Significado |
|-------|------|-------------|
| `nome` | texto | Nome exibido no topo da UI e na contagem regressiva. |
| `banca_alvo` | texto | A banca DO SEU concurso (ex.: `FCC`). Aparece nas justificativas do calibrador e no alerta de fonte miscalibrada. |
| `bancas_divergentes` | lista | Bancas cujo estilo difere da alvo. Questão com origem nelas tende a BÔNUS (Dimensão 1). |
| `data_prova` | `AAAA-MM-DD` | Alimenta a contagem regressiva do painel. Pode ser `null`. |
| `cargo_area` | texto | Informativo (subtítulo do cabeçalho). |
| `blocos` | lista | Cada bloco tem `nome`, `peso` (`ALTO`/`MEDIO`/`BAIXO`) e `grupo` (`NUCLEO` = matérias do seu cargo; `APOIO` = matérias de outros cargos cobradas com menos profundidade; `GERAIS` = conhecimentos gerais). O grupo `APOIO` alimenta a Dimensão 2 do calibrador. |
| `termos_edital` | lista | Termos NOMEADOS no edital. Questão que menciona um deles é forçada a NÍVEL-PROVA. Editáveis depois pela UI (tela Concursos). |
| `exemplos_profundidade_outro_cargo` | lista | Exemplos exibidos ao lado do checkbox "profundidade de outro cargo" na tela Registrar Erro. |

## Exportar / compartilhar

Na tela **Concursos**, o botão **Exportar perfil** gera o JSON do concurso
atual (incluindo termos adicionados pela UI) — útil para versionar nesta
pasta ou compartilhar com outros candidatos.
