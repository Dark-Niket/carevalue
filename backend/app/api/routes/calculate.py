"""Replacement-cost calculation endpoint."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.db.database import save_assessment_snapshot
from app.schemas.careweave import CalculateRequest, CalculateResponse
from app.services.calculation import calculate_replacement_costs

router = APIRouter(tags=["calculations"])


@router.post("/calculate", response_model=CalculateResponse)
def calculate_costs(payload: CalculateRequest) -> CalculateResponse:
    """Calculate daily, monthly, annual, category, and activity replacement costs."""
    settings = get_settings()
    result = calculate_replacement_costs(payload, settings=settings)
    save_assessment_snapshot(settings.database_path, payload, result)
    return result
