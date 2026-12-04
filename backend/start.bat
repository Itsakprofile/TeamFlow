@echo off
echo Starting TeamFlow...

start "TeamFlow Backend" cmd /k "cd /d %~dp0backend && ..\venv\Scripts\python.exe -m uvicorn main:app --reload"

start "TeamFlow Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo TeamFlow services started.
echo Backend: http://127.0.0.1:8000
echo Frontend: http://localhost:5173