"""QELVORA FastAPI Backend Server."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field

from .ai_tutor import chat_with_tutor, generate_ai_explanation
from .analyzer import analyze_experiment_result
from .auth_progress import (
    get_user_progress,
    login_user,
    logout_user,
    register_user,
    save_user_progress,
    verify_user_token,
)
from .config import settings
from .curriculum import LAB_PRESETS, TOPICS, TOPICS_BY_ID, resolve_topic
from .quantum_sandbox import SandboxValidationError, execute_qiskit_code

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="QELVORA AI-powered Quantum Computing Learning Platform API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Pydantic Models ---

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    full_name: str = Field(default="", max_length=80)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class SimulateRequest(BaseModel):
    topic_id: str = Field(default="superposition")
    code: str = Field(min_length=1, max_length=settings.MAX_CODE_LENGTH)
    shots: int = Field(default=1000, ge=settings.MIN_SHOTS, le=settings.MAX_SHOTS)


class AnalyzeRequest(BaseModel):
    topic_id: str = Field(default="superposition")
    shots: int = Field(default=1000, ge=1, le=settings.MAX_SHOTS)
    counts: dict[str, int] = Field(default_factory=dict)
    probabilities: dict[str, float] = Field(default_factory=dict)
    gates: list[str] = Field(default_factory=list)
    circuit_ops: list[dict[str, Any]] = Field(default_factory=list)
    num_qubits: int = Field(default=1, ge=1, le=settings.MAX_QUBITS)
    theoretical_circuit_probabilities: dict[str, float] | None = None
    user_choice: str | None = Field(default=None, pattern="^(matches|different)$")
    error_message: str | None = None


class ExplainRequest(BaseModel):
    topic_id: str = Field(default="superposition")
    topic_title: str = Field(default="Superposition")
    code: str = Field(default="")
    gates: list[str] = Field(default_factory=list)
    circuit_ops: list[dict[str, Any]] = Field(default_factory=list)
    num_qubits: int = Field(default=1)
    shots: int = Field(default=1000)
    expected_distribution: dict[str, float] = Field(default_factory=dict)
    actual_counts: dict[str, int] = Field(default_factory=dict)
    actual_probabilities: dict[str, float] = Field(default_factory=dict)
    theoretical_circuit_probabilities: dict[str, float] | None = None
    error_message: str | None = None
    user_claim: str | None = None
    language: str = Field(default="both", pattern="^(en|te|both)$")


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: str = Field(default="en", pattern="^(en|te)$")
    context: dict[str, Any] = Field(default_factory=dict)
    history: list[ChatMessage] = Field(default_factory=list)


class ProgressUpdateRequest(BaseModel):
    current_topic: str | None = None
    mark_lesson_complete: str | None = None
    mark_experiment_complete: str | None = None
    mark_needs_revision: str | None = None
    clear_revision: str | None = None
    quiz_topic_id: str | None = None
    quiz_selected_index: int | None = None
    quiz_correct: bool | None = None


# --- Auth Dependency ---

async def get_current_user(authorization: str | None = Header(default=None)) -> tuple[dict[str, str], str]:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Authentication required. Please log in.")
    token = authorization.split(" ", 1)[1].strip()
    user = await verify_user_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session token. Please log in again.")
    return user, token


async def get_optional_user(authorization: str | None = Header(default=None)) -> tuple[dict[str, str], str] | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    user = await verify_user_token(token)
    if not user:
        return None
    return user, token


# --- Endpoints ---

@app.get("/api/health")
async def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "auth_mode": "supabase" if settings.supabase_configured else "demo_local",
        "supabase_connected": settings.supabase_configured,
        "ai_connected": settings.ai_configured,
        "ai_provider": settings.active_ai_provider or "rule_based_fallback",
        "simulator": "qiskit_aer.AerSimulator",
        "topic_count": len(TOPICS),
    }


@app.post("/api/auth/register")
async def api_register(payload: RegisterRequest) -> dict[str, Any]:
    try:
        return await register_user(payload.email, payload.password, payload.full_name)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/auth/login")
async def api_login(payload: LoginRequest) -> dict[str, Any]:
    try:
        return await login_user(payload.email, payload.password)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@app.post("/api/auth/logout")
async def api_logout(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    await logout_user(token)
    return {"status": "logged_out"}


@app.get("/api/auth/me")
async def api_me(auth: tuple[dict[str, str], str] = Depends(get_current_user)) -> dict[str, Any]:
    user, token = auth
    progress = await get_user_progress(user["user_id"], user["email"], user["full_name"], token)
    return {
        "auth_mode": "supabase" if settings.supabase_configured else "demo_local",
        "supabase_connected": settings.supabase_configured,
        "user": user,
        "progress": progress,
    }


@app.get("/api/topics")
async def list_topics() -> dict[str, Any]:
    return {"topics": TOPICS, "lab_presets": LAB_PRESETS}


@app.get("/api/lab/presets")
async def list_lab_presets() -> dict[str, Any]:
    return {"presets": LAB_PRESETS}


@app.get("/api/topics/{topic_id}")
async def get_topic(topic_id: str) -> dict[str, Any]:
    topic = resolve_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail=f"Topic '{topic_id}' not found.")
    return {"topic": topic}


@app.get("/api/progress")
async def api_get_progress(auth: tuple[dict[str, str], str] = Depends(get_current_user)) -> dict[str, Any]:
    user, token = auth
    progress = await get_user_progress(user["user_id"], user["email"], user["full_name"], token)
    return {"progress": progress}


@app.post("/api/progress/update")
async def api_update_progress(
    payload: ProgressUpdateRequest,
    auth: tuple[dict[str, str], str] = Depends(get_current_user),
) -> dict[str, Any]:
    user, token = auth
    progress = await get_user_progress(user["user_id"], user["email"], user["full_name"], token)

    if payload.current_topic and resolve_topic(payload.current_topic):
        progress["current_topic"] = resolve_topic(payload.current_topic)["id"]

    if payload.mark_lesson_complete and resolve_topic(payload.mark_lesson_complete):
        tid = resolve_topic(payload.mark_lesson_complete)["id"]
        lessons = list(dict.fromkeys([*progress.get("completed_lessons", []), tid]))
        progress["completed_lessons"] = lessons
        acts = list(progress.get("recent_activities", []))
        acts.insert(0, {"type": "lesson", "topic_id": tid, "label": f"Completed lesson: {resolve_topic(tid)['title']}", "timestamp": datetime.now(timezone.utc).isoformat()})
        progress["recent_activities"] = acts[:25]

    if payload.mark_experiment_complete and resolve_topic(payload.mark_experiment_complete):
        tid = resolve_topic(payload.mark_experiment_complete)["id"]
        exps = list(dict.fromkeys([*progress.get("completed_experiments", []), tid]))
        progress["completed_experiments"] = exps
        progress["topics_requiring_revision"] = [
            t for t in progress.get("topics_requiring_revision", []) if t != tid
        ]

    if payload.mark_needs_revision and resolve_topic(payload.mark_needs_revision):
        tid = resolve_topic(payload.mark_needs_revision)["id"]
        revs = list(dict.fromkeys([*progress.get("topics_requiring_revision", []), tid]))
        progress["topics_requiring_revision"] = revs

    if payload.clear_revision:
        progress["topics_requiring_revision"] = [
            t for t in progress.get("topics_requiring_revision", []) if t != payload.clear_revision
        ]

    if payload.quiz_topic_id and resolve_topic(payload.quiz_topic_id) and payload.quiz_correct is not None:
        tid = resolve_topic(payload.quiz_topic_id)["id"]
        qscores = dict(progress.get("quiz_scores", {}))
        qscores[tid] = {
            "selected_index": payload.quiz_selected_index,
            "correct": payload.quiz_correct,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        progress["quiz_scores"] = qscores
        acts = list(progress.get("recent_activities", []))
        acts.insert(0, {"type": "quiz", "topic_id": tid, "label": f"Quiz ({'Correct' if payload.quiz_correct else 'Reviewed'}): {resolve_topic(tid)['title']}", "timestamp": datetime.now(timezone.utc).isoformat()})
        progress["recent_activities"] = acts[:25]

    saved = await save_user_progress(user["user_id"], progress, token)
    return {"progress": saved}


@app.post("/api/simulator/run")
async def api_run_simulator(
    payload: SimulateRequest,
    auth: tuple[dict[str, str], str] | None = Depends(get_optional_user),
) -> dict[str, Any]:
    topic = resolve_topic(payload.topic_id) or TOPICS_BY_ID["superposition"]
    practical = topic["practical_example"]

    try:
        sim_result = execute_qiskit_code(payload.code, shots=payload.shots)
    except SandboxValidationError as exc:
        raise HTTPException(
            status_code=400,
            detail={
                "error_type": "validation_error",
                "message": str(exc),
            },
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=400,
            detail={
                "error_type": "execution_error",
                "message": str(exc),
            },
        ) from exc

    analysis = analyze_experiment_result(
        topic_id=topic["id"],
        shots=sim_result["shots"],
        counts=sim_result["counts"],
        probabilities=sim_result["probabilities"],
        gates=sim_result["gates"],
        circuit_ops=sim_result["circuit_ops"],
        num_qubits=sim_result["num_qubits"],
        theoretical_circuit_probs=sim_result["theoretical_circuit_probabilities"],
    )

    # Record experiment attempt if user is logged in
    updated_progress = None
    if auth:
        user, token = auth
        progress = await get_user_progress(user["user_id"], user["email"], user["full_name"], token)
        attempts = list(progress.get("experiment_attempts", []))
        attempts.insert(
            0,
            {
                "topic_id": topic["id"],
                "topic_title": topic["title"],
                "shots": sim_result["shots"],
                "counts": sim_result["counts"],
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        )
        progress["experiment_attempts"] = attempts[:25]
        progress["current_topic"] = topic["id"]
        updated_progress = await save_user_progress(user["user_id"], progress, token)

    return {
        "topic_id": topic["id"],
        "topic_title": topic["title"],
        "experiment_name": practical["experiment_name"],
        "expected_distribution": practical["expected_distribution"],
        "expected_summary": practical["expected_summary"],
        "expected_output": topic["expected_output"],
        "simulation": sim_result,
        "initial_analysis": analysis,
        "progress": updated_progress,
    }


@app.post("/api/analyze")
async def api_analyze(
    payload: AnalyzeRequest,
    auth: tuple[dict[str, str], str] | None = Depends(get_optional_user),
) -> dict[str, Any]:
    analysis = analyze_experiment_result(
        topic_id=payload.topic_id,
        shots=payload.shots,
        counts=payload.counts,
        probabilities=payload.probabilities,
        gates=payload.gates,
        circuit_ops=payload.circuit_ops,
        num_qubits=payload.num_qubits,
        theoretical_circuit_probs=payload.theoretical_circuit_probabilities,
        user_choice=payload.user_choice,
        error_message=payload.error_message,
    )

    updated_progress = None
    if auth and payload.user_choice:
        user, token = auth
        progress = await get_user_progress(user["user_id"], user["email"], user["full_name"], token)
        resolved = resolve_topic(payload.topic_id)
        canonical_id = resolved["id"] if resolved else payload.topic_id
        if payload.user_choice == "matches" and analysis["mark_complete_eligible"]:
            progress["completed_experiments"] = list(
                dict.fromkeys([*progress.get("completed_experiments", []), canonical_id])
            )
            progress["completed_lessons"] = list(
                dict.fromkeys([*progress.get("completed_lessons", []), canonical_id])
            )
            progress["topics_requiring_revision"] = [
                t for t in progress.get("topics_requiring_revision", []) if t != canonical_id
            ]
        elif payload.user_choice == "different" and not analysis["is_consistent_with_expected"]:
            progress["topics_requiring_revision"] = list(
                dict.fromkeys([*progress.get("topics_requiring_revision", []), canonical_id])
            )
        updated_progress = await save_user_progress(user["user_id"], progress, token)

    return {"analysis": analysis, "progress": updated_progress}


@app.post("/api/ai/explain")
async def api_ai_explain(payload: ExplainRequest) -> dict[str, Any]:
    context = payload.model_dump(exclude={"language"})
    return await generate_ai_explanation(context, language=payload.language)


@app.post("/api/ai/chat")
async def api_ai_chat(payload: ChatRequest) -> dict[str, Any]:
    history = [m.model_dump() for m in payload.history]
    return await chat_with_tutor(
        message=payload.message,
        context=payload.context,
        history=history,
        language=payload.language,
    )


@app.get("/api/download/prototype")
async def download_prototype():
    zip_path = Path(__file__).resolve().parent.parent.parent.parent / "QELVORA_Prototype.zip"
    if not zip_path.exists():
        raise HTTPException(status_code=404, detail="Prototype archive not found.")
    return FileResponse(
        path=str(zip_path),
        media_type="application/zip",
        filename="QELVORA_Prototype.zip",
    )


# Optional static serving of built frontend when present
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.exists() and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
