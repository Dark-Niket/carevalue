"""Centralized backend configuration for CareWeave."""

from dataclasses import dataclass
from pathlib import Path
import os


@dataclass(frozen=True)
class Settings:
    """Application settings loaded from environment with safe defaults."""

    app_name: str = "CareWeave API"
    service_name: str = "careweave-api"
    version: str = "0.1.0"
    api_v1_prefix: str = "/api/v1"
    currency: str = "INR"
    monthly_days_assumption: int = 30
    annual_days_assumption: int = 365
    cors_origins: tuple[str, ...] = (
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    )
    database_path: Path = Path(
        os.getenv(
            "CAREWEAVE_DB_PATH",
            str(Path(__file__).resolve().parents[2] / "careweave.db"),
        )
    )


def get_settings() -> Settings:
    """Return configured Settings instance."""
    raw_origins = os.getenv("CAREWEAVE_CORS_ORIGINS")
    origins = (
        tuple(o.strip() for o in raw_origins.split(",") if o.strip())
        if raw_origins
        else Settings.cors_origins
    )
    raw_db = os.getenv("CAREWEAVE_DB_PATH")
    db_path = (
        Path(raw_db)
        if raw_db
        else Path(__file__).resolve().parents[2] / "careweave.db"
    )
    return Settings(cors_origins=origins, database_path=db_path)
