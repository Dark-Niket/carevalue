"""Illustrative service-rates endpoint."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.data.rates import RATE_BASIS, RATES_DISCLAIMER, get_illustrative_rates
from app.schemas.careweave import RatesResponse, SampleRateItem
from app.services.calculation import to_clean_number

router = APIRouter(tags=["rates"])


@router.get("/rates", response_model=RatesResponse)
def get_rates() -> RatesResponse:
    """Return centralized illustrative hourly replacement-care rates."""
    settings = get_settings()
    rates = [
        SampleRateItem(
            category=item["category"],
            label=item["label"],
            rate_per_hour=to_clean_number(item["rate_per_hour"]),
        )
        for item in get_illustrative_rates()
    ]
    return RatesResponse(
        currency=settings.currency,
        rate_basis=RATE_BASIS,
        disclaimer=RATES_DISCLAIMER,
        rates=rates,
    )
