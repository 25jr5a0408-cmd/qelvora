"""Configuration and environment status for QELVORA backend."""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    APP_NAME: str = "QELVORA API"
    VERSION: str = "1.0.0"

    # AI Tutor configuration
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "gemini").strip().lower()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "").strip()
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

    # Supabase configuration
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "").strip()
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    # Server & Security
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "QELVORA_CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
        ).split(",")
        if origin.strip()
    ]
    SESSION_SECRET: str = os.getenv(
        "QELVORA_SESSION_SECRET", "qelvora-local-dev-secret-key-2026"
    )
    DEMO_DB_PATH: Path = BASE_DIR / "qelvora_demo.db"

    # Quantum Sandbox Safety Limits
    MAX_QUBITS: int = 10
    MAX_SHOTS: int = 10000
    MIN_SHOTS: int = 1
    MAX_GATES: int = 400
    MAX_CODE_LENGTH: int = 12000

    @property
    def supabase_configured(self) -> bool:
        return bool(self.SUPABASE_URL and self.SUPABASE_ANON_KEY)

    @property
    def ai_configured(self) -> bool:
        if self.AI_PROVIDER == "openai":
            return bool(self.OPENAI_API_KEY)
        if self.AI_PROVIDER == "gemini":
            return bool(self.GEMINI_API_KEY)
        return bool(self.GEMINI_API_KEY or self.OPENAI_API_KEY)

    @property
    def active_ai_provider(self) -> str | None:
        if self.AI_PROVIDER == "openai" and self.OPENAI_API_KEY:
            return "openai"
        if self.GEMINI_API_KEY:
            return "gemini"
        if self.OPENAI_API_KEY:
            return "openai"
        return None


settings = Settings()
