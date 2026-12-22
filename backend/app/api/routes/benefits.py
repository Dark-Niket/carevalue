"""Hypothetical benefit-scenario simulation and retrieval endpoints."""

from fastapi import APIRouter, HTTPException, Query

from app.core.config import get_settings
from app.db.database import (
    get_benefit_scenario_by_id,
    list_benefit_scenarios,
    save_benefit_scenario,
)
from app.schemas.careweave import (
    BenefitScenarioRecord,
    BenefitScenarioRequest,
    BenefitScenarioResponse,
)
from app.services.benefit_simulator import simulate_benefit_scenario

router = APIRouter(tags=["benefit-scenarios"])


@router.post("/benefit-scenarios", response_model=BenefitScenarioResponse)
def create_benefit_scenario(
    payload: BenefitScenarioRequest,
) -> BenefitScenarioResponse:
    """Evaluate a hypothetical benefit amount against estimated monthly care cost."""
    settings = get_settings()
    result = simulate_benefit_scenario(payload, settings=settings)
    save_benefit_scenario(settings.database_path, payload, result)
    return result


@router.get("/benefit-scenarios", response_model=list[BenefitScenarioRecord])
def get_benefit_scenarios(
    limit: int = Query(default=20, ge=1, le=100),
) -> list[BenefitScenarioRecord]:
    """List recent persisted hypothetical benefit scenarios."""
    settings = get_settings()
    rows = list_benefit_scenarios(settings.database_path, limit=limit)
    return [BenefitScenarioRecord(**row) for row in rows]


@router.get("/benefit-scenarios/{scenario_id}", response_model=BenefitScenarioRecord)
def get_benefit_scenario(scenario_id: str) -> BenefitScenarioRecord:
    """Retrieve a persisted hypothetical benefit scenario by ID."""
    settings = get_settings()
    row = get_benefit_scenario_by_id(settings.database_path, scenario_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Benefit scenario not found.")
    return BenefitScenarioRecord(**row)
