@echo off
REM Alternativa sem Docker para Windows: venv + deps + build + navegador.
cd /d "%~dp0"

echo == Estudo Error-Driven — inicializacao local ==

if not exist backend\.venv (
  echo -^> Criando ambiente virtual Python...
  python -m venv backend\.venv
)
backend\.venv\Scripts\pip install -q -r backend\requirements.txt

where npm >nul 2>nul
if %errorlevel%==0 (
  if not exist frontend\dist (
    echo -^> Buildando o frontend...
    pushd frontend
    call npm install --silent
    call npm run build
    popd
  )
) else (
  echo AVISO: npm nao encontrado — usando frontend\dist existente, se houver.
)

start "" http://localhost:8000
echo -^> Servindo em http://localhost:8000 (Ctrl+C para parar)
cd backend
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
