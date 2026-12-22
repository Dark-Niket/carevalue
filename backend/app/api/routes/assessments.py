"""Persisted assessment retrieval endpoints."""

from fastapi import APIRouter, HTTPException, Query

from app.core.config import get_settings
from app.db.database import get_assessment_by_id, list_assessments
from app.schemas.careweave import AssessmentDetailResponse, AssessmentSummaryItem

router = APIRouter(tags=["assessments"])


@router.get("/assessments", response_model=list[AssessmentSummaryItem])
def get_assessments(
    limit: int = Query(default=20, ge=1, le=100),
) -> list[AssessmentSummaryItem]:
    """List recent persisted replacement-cost assessments."""
    settings = get_settings()
    rows = list_assessments(settings.database_path, limit=limit)
    return [AssessmentSummaryItem(**row) for row in rows]


@router.get("/assessments/{assessment_id}", response_model=AssessmentDetailResponse)
def get_assessment(assessment_id: str) -> AssessmentDetailResponse:
    """Retrieve a persisted replacement-cost assessment by ID."""
    settings = get_settings()
    row = get_assessment_by_id(settings.database_path, assessment_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Assessment not found.")
    return AssessmentDetailResponse(**row)
