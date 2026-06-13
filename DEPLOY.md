# Deploy online (host gratuito)

O mesmo código roda local e online **sem alteração**: o backend FastAPI serve
o build estático do frontend, então um único serviço resolve tudo (sem CORS
entre domínios, sem dois deploys para coordenar).

> **Sincronização local⇄online (Fase 1):** manual e explícita. Na aba
> **Concursos**, use *Exportar backup completo* num ambiente e *Importar
> backup* no outro. O arquivo JSON é versionado (campo `versao`).

## Opção A — Render (recomendada, usa o Dockerfile)

1. Suba este repositório para o GitHub.
2. Em [render.com](https://render.com): **New → Web Service → conecte o repo**.
3. Render detecta o `Dockerfile` automaticamente. Configurações:
   - **Instance type:** Free.
   - **Disk (opcional, recomendado):** adicione um disco persistente montado
     em `/app/data` (1 GB) para o SQLite sobreviver a reinícios.
     Sem disco, o plano gratuito apaga o banco a cada deploy/reinício — use o
     backup JSON para restaurar, ou aponte para um PostgreSQL gratuito:
   - **Environment (opcional):** `DATABASE_URL=postgresql://...` (Render
     oferece PostgreSQL gratuito em **New → PostgreSQL**; copie a
     *Internal Database URL*).
4. Deploy. A URL pública (`https://seu-app.onrender.com`) serve a UI e a API.

Observação do plano gratuito: o serviço "hiberna" após ~15 min sem uso e o
primeiro acesso seguinte demora ~30 s para acordar.

## Opção B — Railway

1. [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**.
2. Railway usa o `Dockerfile` da raiz. A porta é injetada via `$PORT`
   (o CMD do Dockerfile já respeita).
3. Para persistência, adicione um **Volume** montado em `/app/data`, ou crie
   um plugin **PostgreSQL** e defina `DATABASE_URL` com a URL gerada.

## Opção C — Fly.io

```bash
fly launch --no-deploy   # detecta o Dockerfile; aceite os padrões
fly volumes create dados --size 1
# em fly.toml, adicione:
#   [mounts]
#     source = "dados"
#     destination = "/app/data"
fly deploy
```

## Opção D — Frontend separado (Vercel/Netlify) + backend no Render

Só vale a pena se você quiser CDN para o frontend. Faça o deploy do backend
como na Opção A e, no projeto do frontend (Vercel/Netlify):

- **Build command:** `npm run build` · **Output:** `dist` · **Root:** `frontend/`
- **Variável de ambiente:** `VITE_API_URL=https://seu-backend.onrender.com`
- No serviço do backend, defina `CORS_ORIGINS=https://seu-front.vercel.app`
  (a API libera essa origem no middleware de CORS).

## Variáveis de ambiente (resumo)

| Variável | Padrão | Para quê |
|----------|--------|----------|
| `DATABASE_URL` | SQLite em `backend/data/estudo.db` | Trocar para PostgreSQL: `postgresql://user:senha@host/db` |
| `DATA_DIR` | `backend/data` | Onde fica o arquivo SQLite |
| `PERFIS_DIR` | `perfis/` | Pasta dos perfis (seed) |
| `FRONTEND_DIST` | `frontend/dist` | Build estático servido pelo backend |
| `CORS_ORIGINS` | `http://localhost:5173` | Origens extras (só na Opção D) |
| `PORT` | `8000` | Porta (hosts gratuitos injetam a deles) |
