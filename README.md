# Estudo Error-Driven

Sistema de estudo **orientado a erros** para concursos. Ele **não é um banco de
questões**: você registra as questões que errou em outras plataformas (Guruja,
Tec Concursos…) e cada erro vira três ativos:

1. **Veredito de relevância** — o calibrador decide se a questão é
   🟢 **NÍVEL-PROVA** (consolidar) ou 🟡 **BÔNUS** (não priorize), com base nos
   dados do concurso ativo (termos do edital, banca-alvo, grupo do bloco);
2. **Reconsolidação conceitual** — o erro alimenta a revisão espaçada do
   *conceito* (2 → 4 → 8 → 16 dias → consolidado), com link direto para o seu
   material de estudo;
3. **Registro de padrão** — 2+ erros do mesmo conceito pela mesma categoria
   viram um **ponto cego** fixado no topo da fila.

**Multi-concurso por design:** nenhum bloco, banca, termo de edital ou data de
prova está em código. Tudo vem de um *perfil de concurso* (JSON) — o SEFAZ-CE
2026 é apenas o seed inicial. Para o próximo concurso, crie um novo perfil a
partir do edital: veja [`perfis/README.md`](perfis/README.md).

## Como rodar

### Com Docker (recomendado)

```bash
docker-compose up
```

Abra <http://localhost:8000>. Na primeira execução o perfil SEFAZ-CE 2026 é
importado e ativado automaticamente. Os dados ficam no volume `dados`.

### Sem Docker

```bash
./run.sh        # Linux/macOS
run.bat         # Windows
```

O script cria o venv, instala as dependências, builda o frontend (requer
Node.js para o primeiro build) e abre o navegador em <http://localhost:8000>.

### Modo desenvolvimento (hot-reload)

```bash
# terminal 1 — API em :8000
cd backend && .venv/bin/uvicorn app.main:app --reload

# terminal 2 — frontend em :5173 (proxy de /api para :8000)
cd frontend && npm run dev
```

### Testes

```bash
cd backend && .venv/bin/python -m pytest tests/ -v
```

## Fluxo de uso diário

1. **Errou uma questão** em outra plataforma → aba **✍️ Registrar erro**:
   cole o enunciado, gabarito e sua resposta; escolha o bloco (botões
   coloridos) e o conceito (autocomplete cria na hora); veja o veredito do
   calibrador (com direito a discordar); marque a categoria do erro; salve.
   Projetado para levar **menos de 60 segundos**.
2. **Todo dia** → aba **📊 Painel**: revise os conceitos vencidos
   (botões *Lembrei* / *Não lembrei*), ataque os pontos cegos em vermelho e
   observe o alerta de fonte miscalibrada (se >30% dos erros forem BÔNUS, sua
   fonte de questões não está filtrada pela banca-alvo).
3. **Sincronizar local⇄online** → aba **🏛️ Concursos**: exporte o backup
   completo (JSON) num lado e importe no outro. Lá também ficam o export do
   `erros-recorrentes.md` e a edição dos termos do edital.

## Código de cores (fixo em toda a UI)

| Cor | Significado |
|-----|-------------|
| 🔵 Azul | Conceitos / informação |
| 🔴 Vermelho | Pegadinha / ponto cego / alerta |
| 🟢 Verde | Consolidado / dica / nível-prova |
| 🟣 Roxo | Conexão com o edital |
| 🟡 Âmbar | Aviso / bônus |

## Arquitetura (que também é material de estudo)

```
backend/app/
├── main.py        # composição da aplicação FastAPI + serve o frontend
├── database.py    # engine SQLAlchemy; DATABASE_URL troca SQLite⇄PostgreSQL
├── models.py      # tabelas (ORM declarativo, FKs, enums)
├── schemas.py     # contratos da API (Pydantic v2)
├── calibrador.py  # motor de calibração (regras orientadas a dados)
├── revisao.py     # algoritmo de revisão espaçada (2→4→8→16)
├── seed.py        # importação de perfis de concurso
└── routers/       # endpoints REST por recurso
frontend/src/      # React + TypeScript + Vite + Tailwind
perfis/            # perfis de concurso (JSON) — o edital como dado
```

O código tem comentários didáticos em português sobre as decisões de
arquitetura (REST, camadas, ORM, migrações, BFF…) — vários desses temas caem
na prova.

Para colocar online (Render/Railway/Fly.io), veja [`DEPLOY.md`](DEPLOY.md).
