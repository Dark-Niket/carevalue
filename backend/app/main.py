"""FastAPI application entrypoint for CareWeave backend."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import assessments, benefits, calculate, health, rates
from app.core.config import get_settings
from app.db.database import init_db


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize SQLite schema on startup."""
    settings = get_settings()
    init_db(settings.database_path)
    yield


def create_app() -> FastAPI:
    """Build and configure the FastAPI application."""
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        version=settings.version,
        description=(
            "CareWeave backend API for unpaid-caregiver replacement-cost "
            "estimation and hypothetical benefit-design scenarios."
        ),
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        """Return a concise, frontend-friendly JSON error detail string."""
        errors = exc.errors()
        if errors:
            first = errors[0]
            loc = ".".join(str(part) for part in first.get("loc", []) if part != "body")
            msg = first.get("msg", "Invalid request payload.")
            detail = f"{loc}: {msg}" if loc else msg
        else:
            detail = "Invalid request payload."
        return JSONResponse(status_code=422, content={"detail": detail})

    application.include_router(health.router)
    application.include_router(rates.router, prefix=settings.api_v1_prefix)
    application.include_router(calculate.router, prefix=settings.api_v1_prefix)
    application.include_router(assessments.router, prefix=settings.api_v1_prefix)
    application.include_router(benefits.router, prefix=settings.api_v1_prefix)

    return application


app = create_app()
