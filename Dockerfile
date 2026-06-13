# Build multi-stage (conceito de prova: Docker, imagens enxutas).
# Estágio 1 compila o frontend; estágio 2 roda só o Python + o build estático.
# A imagem final não carrega Node nem node_modules — menor e mais segura.

# ---- Estágio 1: build do frontend ----
FROM node:22-alpine AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- Estágio 2: backend + estáticos ----
FROM python:3.12-slim
WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./app
COPY perfis ./perfis
COPY --from=frontend /build/dist ./frontend-dist

# Variáveis lidas por database.py / seed.py / main.py — nada hard-coded.
ENV DATA_DIR=/app/data \
    PERFIS_DIR=/app/perfis \
    FRONTEND_DIST=/app/frontend-dist \
    PORT=8000

EXPOSE 8000
# $PORT permite que hosts gratuitos (Render/Railway) injetem a porta deles.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
