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


def _clean_db_number(value: float) -> int | float:
    return int(value) if float(value).is_integer() else float(value)


def list_assessments(db_path: Path, limit: int = 20) -> list[dict]:
    """Return recent persisted assessment summaries ordered newest first."""
    with get_connection(db_path) as conn:
        rows = conn.execute(
            """
            SELECT
                a.id,
                a.household_id,
                h.display_name,
                h.dependants,
                a.created_at,
                a.currency,
                a.daily_total,
                a.monthly_total,
                a.annual_total,
                a.total_hours_per_day,
                a.activity_count
            FROM assessments a
            JOIN households h ON h.id = a.household_id
            ORDER BY a.created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [
        {
            "id": row["id"],
            "household_id": row["household_id"],
            "display_name": row["display_name"],
            "dependants": row["dependants"],
            "created_at": row["created_at"],
            "currency": row["currency"],
            "daily_total": _clean_db_number(row["daily_total"]),
            "monthly_total": _clean_db_number(row["monthly_total"]),
            "annual_total": _clean_db_number(row["annual_total"]),
            "total_hours_per_day": _clean_db_number(row["total_hours_per_day"]),
            "activity_count": row["activity_count"],
        }
        for row in rows
    ]


def get_assessment_by_id(db_path: Path, assessment_id: str) -> Optional[dict]:
    """Return a full persisted assessment by ID, or None if not found."""
    with get_connection(db_path) as conn:
        row = conn.execute(
            """
            SELECT
                a.id,
                a.household_id,
                h.display_name,
                h.dependants,
                a.created_at,
                a.currency,
                a.daily_total,
                a.monthly_total,
                a.annual_total,
                a.total_hours_per_day,
                a.activity_count,
                a.snapshot_json
            FROM assessments a
            JOIN households h ON h.id = a.household_id
            WHERE a.id = ?
            """,
            (assessment_id,),
        ).fetchone()

    if row is None:
        return None

    return {
        "id": row["id"],
        "household_id": row["household_id"],
        "display_name": row["display_name"],
        "dependants": row["dependants"],
        "created_at": row["created_at"],
        "currency": row["currency"],
        "daily_total": _clean_db_number(row["daily_total"]),
        "monthly_total": _clean_db_number(row["monthly_total"]),
        "annual_total": _clean_db_number(row["annual_total"]),
        "total_hours_per_day": _clean_db_number(row["total_hours_per_day"]),
        "activity_count": row["activity_count"],
        "calculation": json.loads(row["snapshot_json"]),
    }


def list_benefit_scenarios(db_path: Path, limit: int = 20) -> list[dict]:
    """Return recent persisted benefit scenarios ordered newest first."""
    with get_connection(db_path) as conn:
        rows = conn.execute(
            """
            SELECT
                id,
                assessment_id,
                benefit_amount,
                estimated_monthly_replacement_cost,
                payment_style,
                estimated_coverage_months,
                created_at
            FROM benefit_scenarios
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [
        {
            "id": row["id"],
            "assessment_id": row["assessment_id"],
            "benefit_amount": _clean_db_number(row["benefit_amount"]),
            "estimated_monthly_replacement_cost": _clean_db_number(
                row["estimated_monthly_replacement_cost"]
            ),
            "payment_style": row["payment_style"],
            "estimated_coverage_months": row["estimated_coverage_months"],
            "created_at": row["created_at"],
        }
        for row in rows
    ]


def get_benefit_scenario_by_id(
    db_path: Path, scenario_id: str
) -> Optional[dict]:
    """Return a persisted benefit scenario by ID, or None if not found."""
    with get_connection(db_path) as conn:
        row = conn.execute(
            """
            SELECT
                id,
                assessment_id,
                benefit_amount,
                estimated_monthly_replacement_cost,
                payment_style,
                estimated_coverage_months,
                created_at
            FROM benefit_scenarios
            WHERE id = ?
            """,
            (scenario_id,),
        ).fetchone()

    if row is None:
        return None

    return {
        "id": row["id"],
        "assessment_id": row["assessment_id"],
        "benefit_amount": _clean_db_number(row["benefit_amount"]),
        "estimated_monthly_replacement_cost": _clean_db_number(
            row["estimated_monthly_replacement_cost"]
        ),
        "payment_style": row["payment_style"],
        "estimated_coverage_months": row["estimated_coverage_months"],
        "created_at": row["created_at"],
    }
