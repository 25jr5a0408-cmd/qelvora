"""Authentication and per-student learning progress (Supabase or clearly labeled local Demo Mode)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import sqlite3
import time
from datetime import datetime, timezone
from typing import Any

import httpx

from .config import settings
from .curriculum import TOPICS


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _default_progress(user_id: str, email: str, full_name: str = "") -> dict[str, Any]:
    return {
        "user_id": user_id,
        "email": email,
        "full_name": full_name or email.split("@")[0],
        "completed_lessons": [],
        "completed_experiments": [],
        "current_topic": "intro-quantum-computing",
        "topics_requiring_revision": [],
        "experiment_attempts": [],
        "quiz_scores": {},
        "recent_activities": [],
        "learning_progress": 0,
        "updated_at": _now_iso(),
    }


def _recompute_progress_pct(progress: dict[str, Any]) -> dict[str, Any]:
    total = len(TOPICS)
    completed_lessons = set(progress.get("completed_lessons", []))
    completed_exps = set(progress.get("completed_experiments", []))
    # Weighted: 50% lessons, 50% experiments across 12 topics (or proportional)
    score = (len(completed_lessons) * 0.5 + len(completed_exps) * 0.5) / max(total, 1)
    progress["learning_progress"] = min(100, round(score * 100))
    progress.setdefault("quiz_scores", {})
    progress.setdefault("recent_activities", [])
    progress["updated_at"] = _now_iso()
    return progress


class DemoAuthStore:
    """SQLite-backed local auth & progress store used ONLY when Supabase is not configured."""

    def __init__(self) -> None:
        self.db_path = settings.DEMO_DB_PATH
        self._init_db()

    def _conn(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._conn() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS demo_users (
                    user_id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    full_name TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS demo_progress (
                    user_id TEXT PRIMARY KEY,
                    progress_json TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS revoked_tokens (
                    token TEXT PRIMARY KEY,
                    revoked_at TEXT NOT NULL
                )
                """
            )
            # Ensure a ready-to-test demo student account exists
            cur = conn.execute(
                "SELECT user_id FROM demo_users WHERE email = ?",
                ("student@qelvora.ai",),
            )
            if cur.fetchone() is None:
                uid = "demo-student-001"
                pw_hash = self._hash_password("quantum123")
                conn.execute(
                    "INSERT INTO demo_users (user_id, email, full_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                    (uid, "student@qelvora.ai", "Quantum Explorer", pw_hash, _now_iso()),
                )
                prog = _default_progress(uid, "student@qelvora.ai", "Quantum Explorer")
                conn.execute(
                    "INSERT INTO demo_progress (user_id, progress_json, updated_at) VALUES (?, ?, ?)",
                    (uid, json.dumps(prog), _now_iso()),
                )

    @staticmethod
    def _hash_password(password: str, salt: str | None = None) -> str:
        salt = salt or secrets.token_hex(16)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
        return f"{salt}${dk.hex()}"

    @classmethod
    def _verify_password(cls, password: str, stored_hash: str) -> bool:
        try:
            salt, _ = stored_hash.split("$", 1)
            return hmac.compare_digest(cls._hash_password(password, salt), stored_hash)
        except ValueError:
            return False

    def _issue_token(self, user_id: str, email: str) -> str:
        exp = int(time.time()) + 60 * 60 * 24 * 7
        raw_payload = f"{user_id}|{email}|{exp}".encode("utf-8")
        payload_b64 = base64.urlsafe_b64encode(raw_payload).decode("ascii").rstrip("=")
        sig = hmac.new(
            settings.SESSION_SECRET.encode("utf-8"),
            payload_b64.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        return f"demo.{payload_b64}.{sig}"

    def verify_token(self, token: str) -> dict[str, str] | None:
        if not token.startswith("demo."):
            return None
        with self._conn() as conn:
            if conn.execute("SELECT 1 FROM revoked_tokens WHERE token = ?", (token,)).fetchone():
                return None
        try:
            _, payload_b64, sig = token.split(".", 2)
            expected_sig = hmac.new(
                settings.SESSION_SECRET.encode("utf-8"),
                payload_b64.encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()
            if not hmac.compare_digest(sig, expected_sig):
                return None
            padded = payload_b64 + "=" * (-len(payload_b64) % 4)
            payload = base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8")
            user_id, email, exp_str = payload.split("|", 2)
            if int(exp_str) < int(time.time()):
                return None
            with self._conn() as conn:
                row = conn.execute(
                    "SELECT user_id, email, full_name FROM demo_users WHERE user_id = ?",
                    (user_id,),
                ).fetchone()
                if not row:
                    return None
                return {
                    "user_id": row["user_id"],
                    "email": row["email"],
                    "full_name": row["full_name"],
                }
        except Exception:
            return None

    def register(self, email: str, password: str, full_name: str) -> dict[str, Any]:
        norm_email = email.strip().lower()
        with self._conn() as conn:
            existing = conn.execute(
                "SELECT user_id FROM demo_users WHERE email = ?", (norm_email,)
            ).fetchone()
            if existing:
                raise ValueError("An account with this email already exists.")
            uid = f"demo-{secrets.token_hex(8)}"
            pw_hash = self._hash_password(password)
            display_name = full_name.strip() or norm_email.split("@")[0]
            conn.execute(
                "INSERT INTO demo_users (user_id, email, full_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                (uid, norm_email, display_name, pw_hash, _now_iso()),
            )
            prog = _default_progress(uid, norm_email, display_name)
            conn.execute(
                "INSERT INTO demo_progress (user_id, progress_json, updated_at) VALUES (?, ?, ?)",
                (uid, json.dumps(prog), _now_iso()),
            )
        token = self._issue_token(uid, norm_email)
        return {
            "auth_mode": "demo_local",
            "supabase_connected": False,
            "access_token": token,
            "user": {"user_id": uid, "email": norm_email, "full_name": display_name},
            "progress": prog,
        }

    def login(self, email: str, password: str) -> dict[str, Any]:
        norm_email = email.strip().lower()
        with self._conn() as conn:
            row = conn.execute(
                "SELECT user_id, email, full_name, password_hash FROM demo_users WHERE email = ?",
                (norm_email,),
            ).fetchone()
            if not row or not self._verify_password(password, row["password_hash"]):
                raise ValueError("Invalid email or password.")
            uid = row["user_id"]
            prog = self.get_progress(uid, row["email"], row["full_name"])
        token = self._issue_token(uid, row["email"])
        return {
            "auth_mode": "demo_local",
            "supabase_connected": False,
            "access_token": token,
            "user": {
                "user_id": uid,
                "email": row["email"],
                "full_name": row["full_name"],
            },
            "progress": prog,
        }

    def logout(self, token: str) -> None:
        if token:
            with self._conn() as conn:
                conn.execute(
                    "INSERT OR IGNORE INTO revoked_tokens (token, revoked_at) VALUES (?, ?)",
                    (token, _now_iso()),
                )

    def get_progress(self, user_id: str, email: str, full_name: str = "") -> dict[str, Any]:
        with self._conn() as conn:
            row = conn.execute(
                "SELECT progress_json FROM demo_progress WHERE user_id = ?",
                (user_id,),
            ).fetchone()
            if not row:
                prog = _default_progress(user_id, email, full_name)
                conn.execute(
                    "INSERT INTO demo_progress (user_id, progress_json, updated_at) VALUES (?, ?, ?)",
                    (user_id, json.dumps(prog), _now_iso()),
                )
                return prog
            prog = json.loads(row["progress_json"])
            prog.setdefault("quiz_scores", {})
            prog.setdefault("recent_activities", [])
            return prog

    def save_progress(self, user_id: str, progress: dict[str, Any]) -> dict[str, Any]:
        progress = _recompute_progress_pct(progress)
        with self._conn() as conn:
            conn.execute(
                """
                INSERT INTO demo_progress (user_id, progress_json, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET
                    progress_json = excluded.progress_json,
                    updated_at = excluded.updated_at
                """,
                (user_id, json.dumps(progress), _now_iso()),
            )
        return progress


demo_store = DemoAuthStore()


def _supabase_headers(token: str | None = None) -> dict[str, str]:
    key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_ANON_KEY
    headers = {
        "apikey": settings.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    elif key:
        headers["Authorization"] = f"Bearer {key}"
    return headers


async def register_user(email: str, password: str, full_name: str) -> dict[str, Any]:
    if not settings.supabase_configured:
        return demo_store.register(email, password, full_name)

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            f"{settings.SUPABASE_URL}/auth/v1/signup",
            headers=_supabase_headers(),
            json={
                "email": email.strip().lower(),
                "password": password,
                "data": {"full_name": full_name.strip() or email.split("@")[0]},
            },
        )
        data = resp.json()
        if resp.status_code >= 400:
            raise ValueError(data.get("msg") or data.get("error_description") or "Supabase registration failed.")

        user = data.get("user") or {}
        uid = user.get("id", "")
        session = data.get("session") or {}
        token = session.get("access_token", "")
        if not token:
            # Email confirmation may be enabled in Supabase project
            return {
                "auth_mode": "supabase",
                "supabase_connected": True,
                "confirmation_required": True,
                "access_token": "",
                "user": {
                    "user_id": uid,
                    "email": user.get("email", email),
                    "full_name": full_name,
                },
                "progress": _default_progress(uid, email, full_name),
            }
        prog = await get_user_progress(uid, user.get("email", email), full_name, token)
        return {
            "auth_mode": "supabase",
            "supabase_connected": True,
            "access_token": token,
            "user": {
                "user_id": uid,
                "email": user.get("email", email),
                "full_name": full_name,
            },
            "progress": prog,
        }


async def login_user(email: str, password: str) -> dict[str, Any]:
    if not settings.supabase_configured:
        return demo_store.login(email, password)

    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            f"{settings.SUPABASE_URL}/auth/v1/token?grant_type=password",
            headers=_supabase_headers(),
            json={"email": email.strip().lower(), "password": password},
        )
        data = resp.json()
        if resp.status_code >= 400:
            raise ValueError(data.get("error_description") or data.get("msg") or "Invalid credentials.")

        token = data["access_token"]
        user = data["user"]
        uid = user["id"]
        full_name = (user.get("user_metadata") or {}).get("full_name") or user["email"].split("@")[0]
        prog = await get_user_progress(uid, user["email"], full_name, token)
        return {
            "auth_mode": "supabase",
            "supabase_connected": True,
            "access_token": token,
            "user": {"user_id": uid, "email": user["email"], "full_name": full_name},
            "progress": prog,
        }


async def verify_user_token(token: str) -> dict[str, str] | None:
    if not token:
        return None
    if not settings.supabase_configured:
        return demo_store.verify_token(token)

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{settings.SUPABASE_URL}/auth/v1/user",
                headers=_supabase_headers(token),
            )
            if resp.status_code >= 400:
                return None
            user = resp.json()
            return {
                "user_id": user["id"],
                "email": user["email"],
                "full_name": (user.get("user_metadata") or {}).get("full_name") or user["email"].split("@")[0],
            }
    except Exception:
        return None


async def logout_user(token: str) -> None:
    if not settings.supabase_configured:
        demo_store.logout(token)
        return
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.post(
                f"{settings.SUPABASE_URL}/auth/v1/logout",
                headers=_supabase_headers(token),
            )
    except Exception:
        pass


async def get_user_progress(
    user_id: str, email: str, full_name: str = "", token: str | None = None
) -> dict[str, Any]:
    if not settings.supabase_configured:
        return demo_store.get_progress(user_id, email, full_name)

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(
                f"{settings.SUPABASE_URL}/rest/v1/student_progress?user_id=eq.{user_id}&select=*",
                headers=_supabase_headers(token),
            )
            if resp.status_code == 200 and resp.json():
                row = resp.json()[0]
                return row.get("progress_data") or _default_progress(user_id, email, full_name)
    except Exception:
        pass
    return _default_progress(user_id, email, full_name)


async def save_user_progress(
    user_id: str, progress: dict[str, Any], token: str | None = None
) -> dict[str, Any]:
    if not settings.supabase_configured:
        return demo_store.save_progress(user_id, progress)

    progress = _recompute_progress_pct(progress)
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            headers = _supabase_headers(token)
            headers["Prefer"] = "resolution=merge-duplicates,return=representation"
            await client.post(
                f"{settings.SUPABASE_URL}/rest/v1/student_progress",
                headers=headers,
                json={
                    "user_id": user_id,
                    "email": progress.get("email", ""),
                    "progress_data": progress,
                    "updated_at": progress["updated_at"],
                },
            )
    except Exception:
        pass
    return progress
