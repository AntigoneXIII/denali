"""Configuration loaded from environment (.env)."""
from __future__ import annotations

import os
from functools import lru_cache


class Settings:
    def __init__(self) -> None:
        self.database_url: str = os.getenv(
            "DATABASE_URL",
            "postgresql+psycopg://risk:risk@localhost:5432/sarisk",
        )
        self.cors_origins: list[str] = [
            o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()
        ]
        # API keys (optional in dev; required for live ingestion)
        self.comtrade_key: str | None = os.getenv("COMTRADE_KEY")
        self.eskomsepush_token: str | None = os.getenv("ESKOMSEPUSH_TOKEN")
        self.opensanctions_key: str | None = os.getenv("OPENSANCTIONS_KEY")
        self.opensanctions_base: str = os.getenv(
            "OPENSANCTIONS_BASE", "https://api.opensanctions.org"
        )
        self.ingest_user_agent: str = os.getenv(
            "INGEST_USER_AGENT", "sa-risk-intel/0.1 (+https://github.com)"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
