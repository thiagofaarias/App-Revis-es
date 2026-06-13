#!/usr/bin/env bash
# Alternativa sem Docker: cria o venv, instala dependências, builda o
# frontend (se o Node estiver disponível) e abre o navegador.
set -e
cd "$(dirname "$0")"

echo "== Estudo Error-Driven — inicialização local =="

# 1. Backend: venv + dependências
if [ ! -d backend/.venv ]; then
  echo "-> Criando ambiente virtual Python…"
  python3 -m venv backend/.venv
fi
backend/.venv/bin/pip install -q -r backend/requirements.txt

# 2. Frontend: build estático (servido pelo próprio backend)
if command -v npm >/dev/null 2>&1; then
  if [ ! -d frontend/dist ] || [ frontend/src -nt frontend/dist ]; then
    echo "-> Buildando o frontend…"
    (cd frontend && npm install --silent && npm run build)
  fi
else
  echo "AVISO: npm não encontrado — usando frontend/dist existente (se houver)."
fi

# 3. Abrir o navegador (após o servidor subir)
( sleep 2
  if command -v xdg-open >/dev/null 2>&1; then xdg-open http://localhost:8000
  elif command -v open >/dev/null 2>&1; then open http://localhost:8000
  fi ) &

# 4. Subir o servidor (a API e o frontend na mesma porta)
echo "-> Servindo em http://localhost:8000 (Ctrl+C para parar)"
cd backend && .venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
