"""Health check endpoint."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.careweave import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Return service health status."""
    settings = get_settings()
    return HealthResponse(status="ok", service=settings.service_name)
