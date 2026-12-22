"""Hypothetical benefit-scenario simulation endpoint."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.db.database import save_benefit_scenario
from app.schemas.careweave import BenefitScenarioRequest, BenefitScenarioResponse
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
