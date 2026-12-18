# Starts QELVORA FastAPI + built frontend on http://127.0.0.1:8000
Set-Location "$PSScriptRoot\backend"
& ".\.venv\Scripts\uvicorn.exe" app.main:app --host 127.0.0.1 --port 8000
