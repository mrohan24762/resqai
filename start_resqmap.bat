@echo off
title ResQMap - Disaster Management System Launcher
echo Starting ResQMap Backend (FastAPI on port 8000)...
start "ResQMap Backend" cmd /k "cd /d "%~dp0backend" && uvicorn app.main:app --host 127.0.0.1 --port 8000"

echo Starting ResQMap Frontend (Vite on port 5173)...
start "ResQMap Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --host 127.0.0.1 --port 5173"

timeout /t 3 /nobreak > nul
echo Opening http://localhost:5173 in your browser...
start http://localhost:5173
