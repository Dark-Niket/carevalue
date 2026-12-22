"""Lightweight SQLite schema and persistence helpers for CareWeave.

Stores optional prototype snapshots for households, care activities,
assessments, and benefit scenarios without authentication or PII.
"""

from contextlib import contextmanager
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
from typing import Iterator, Optional
import uuid

from app.schemas.careweave import (
    BenefitScenarioRequest,
    BenefitScenarioResponse,
    CalculateRequest,
    CalculateResponse,
)


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def get_connection(db_path: Path) -> Iterator[sqlite3.Connection]:
    """Open a SQLite connection with foreign keys enabled."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(db_path: Path) -> None:
    """Create CareWeave prototype tables if they do not already exist."""
    with get_connection(db_path) as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS households (
                id TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                dependants INTEGER NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS care_activities (
                id TEXT NOT NULL,
                household_id TEXT NOT NULL,
                category TEXT NOT NULL,
                label TEXT NOT NULL,
                hours_per_day REAL NOT NULL,
                rate_per_hour REAL NOT NULL,
                rate_source TEXT NOT NULL,
                notes TEXT,
                PRIMARY KEY (id, household_id),
                FOREIGN KEY (household_id) REFERENCES households(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS assessments (
                id TEXT PRIMARY KEY,
                household_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                currency TEXT NOT NULL,
                monthly_days_assumption INTEGER NOT NULL,
                annual_days_assumption INTEGER NOT NULL,
                daily_total REAL NOT NULL,
                monthly_total REAL NOT NULL,
                annual_total REAL NOT NULL,
                total_hours_per_day REAL NOT NULL,
                activity_count INTEGER NOT NULL,
                snapshot_json TEXT NOT NULL,
                FOREIGN KEY (household_id) REFERENCES households(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS benefit_scenarios (
                id TEXT PRIMARY KEY,
                assessment_id TEXT,
                benefit_amount REAL NOT NULL,
                estimated_monthly_replacement_cost REAL NOT NULL,
                payment_style TEXT NOT NULL,
                estimated_coverage_months REAL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE SET NULL
            );
            """
        )


def save_assessment_snapshot(
    db_path: Path,
    request: CalculateRequest,
    response: CalculateResponse,
) -> str:
    """Persist a household, its activities, and the calculated assessment snapshot."""
    household_id = str(uuid.uuid4())
    assessment_id = str(uuid.uuid4())
    now = _utc_now_iso()

    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT INTO households (id, display_name, dependants, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                household_id,
                request.household.display_name,
                request.household.dependants,
                now,
            ),
        )

        for act in request.care_activities:
            conn.execute(
                """
                INSERT INTO care_activities (
                    id, household_id, category, label,
                    hours_per_day, rate_per_hour, rate_source, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    act.id,
                    household_id,
                    act.category,
                    act.label,
                    float(act.hours_per_day),
                    float(act.rate_per_hour),
                    act.rate_source,
                    act.notes,
                ),
            )

        conn.execute(
            """
            INSERT INTO assessments (
                id, household_id, created_at, currency,
                monthly_days_assumption, annual_days_assumption,
                daily_total, monthly_total, annual_total,
                total_hours_per_day, activity_count, snapshot_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                assessment_id,
                household_id,
                now,
                response.currency,
                response.period_assumptions.monthly_days,
                response.period_assumptions.annual_days,
                float(response.totals.daily),
                float(response.totals.monthly),
                float(response.totals.annual),
                float(response.total_hours_per_day),
                response.activity_count,
                json.dumps(response.model_dump()),
            ),
        )

    return assessment_id


def save_benefit_scenario(
    db_path: Path,
    request: BenefitScenarioRequest,
    response: BenefitScenarioResponse,
    assessment_id: Optional[str] = None,
) -> str:
    """Persist a hypothetical benefit scenario evaluation."""
    scenario_id = str(uuid.uuid4())
    now = _utc_now_iso()

    with get_connection(db_path) as conn:
        conn.execute(
            """
            INSERT INTO benefit_scenarios (
                id, assessment_id, benefit_amount,
                estimated_monthly_replacement_cost, payment_style,
                estimated_coverage_months, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scenario_id,
                assessment_id,
                float(response.benefit_amount),
                float(response.estimated_monthly_replacement_cost),
                response.payment_style,
                response.estimated_coverage_months,
                now,
            ),
        )

    return scenario_id
