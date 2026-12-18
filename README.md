# QELVORA — Explore Quantum. Build Intelligence.

QELVORA is an AI-powered interactive Quantum Computing Learning Platform built with **React + TypeScript + Tailwind CSS + Monaco Editor + Recharts** on the frontend and **Python + FastAPI + Qiskit + Qiskit Aer** on the backend.

## Architecture

- `backend/` — FastAPI server (`app/main.py`)
  - `app/curriculum.py`: 12 step-by-step quantum computing topics (Intro through QFT).
  - `app/quantum_sandbox.py`: AST-validated restricted Python sandbox executing real quantum circuits on `qiskit_aer.AerSimulator`.
  - `app/analyzer.py`: Statistical Expected vs Actual analyzer using binomial standard error ($\sigma = \sqrt{p(1-p)/N}$) so valid shot randomness is never mislabeled as a bug.
  - `app/ai_tutor.py`: Secure backend AI Quantum Tutor integration (`GEMINI_API_KEY` or `OPENAI_API_KEY`) with English + Telugu explanations and an honest rule-based fallback when no API key is configured.
  - `app/auth_progress.py`: Supabase Auth & Progress persistence (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) with a clearly labeled local SQLite **Demo Mode** fallback (`student@qelvora.ai` / `quantum123`).
- `frontend/` — React + TypeScript + Vite application
  - Welcome Page, Email Auth / Demo Mode, Protected Student Dashboard, 12-Topic Quantum Learning Library, Practical Python + Qiskit Lab (Monaco Editor), Dedicated Output Page (Interactive Recharts + SVG Circuit Diagram + Expected vs Actual Analysis), and AI Quantum Tutor Chat.

## Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # Optional: add GEMINI_API_KEY / OPENAI_API_KEY / SUPABASE_* keys
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Run backend tests:
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

## Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173` (Vite proxies `/api` to `http://127.0.0.1:8000`), or run `npm run build` and serve both frontend and backend directly from FastAPI at `http://127.0.0.1:8000`.
