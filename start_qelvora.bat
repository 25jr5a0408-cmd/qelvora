@echo off
title QELVORA Server (http://127.0.0.1:8000)
cd /d "%~dp0backend"
echo Starting QELVORA at http://127.0.0.1:8000 ...
echo Keep this window open while using the website.
".venv\Scripts\uvicorn.exe" app.main:app --host 127.0.0.1 --port 8000
pause
