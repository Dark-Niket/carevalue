"""Centralized illustrative service-rate configuration.

IMPORTANT:
These starter rates are illustrative demonstration values only,
not verified local or national market quotations.
"""

from decimal import Decimal
from typing import TypedDict

from app.schemas.careweave import CareCategory


class CategoryRateInfo(TypedDict):
    """Metadata and illustrative hourly rate for a care category."""

    category: CareCategory
    label: str
    default_activity_label: str
    rate_per_hour: Decimal


RATE_BASIS = "illustrative_sample"
RATES_DISCLAIMER = "Illustrative sample rates; not verified market quotations."
CALCULATION_DISCLAIMER = (
    "Estimates are based on entered or illustrative replacement-service rates. "
    "They are not verified quotations."
)
BENEFIT_DISCLAIMER = (
    "This is an illustrative benefit-design scenario, not an insurance quote "
    "or recommendation."
)

CATEGORY_RATES: dict[CareCategory, CategoryRateInfo] = {
    "childcare": {
        "category": "childcare",
        "label": "Childcare",
        "default_activity_label": "Child supervision",
        "rate_per_hour": Decimal("100"),
    },
    "eldercare": {
        "category": "eldercare",
        "label": "Eldercare",
        "default_activity_label": "Daily assistance",
        "rate_per_hour": Decimal("150"),
    },
    "household": {
        "category": "household",
        "label": "Household",
        "default_activity_label": "Household tasks",
        "rate_per_hour": Decimal("80"),
    },
    "support": {
        "category": "support",
        "label": "Practical support",
        "default_activity_label": "Practical support",
        "rate_per_hour": Decimal("100"),
    },
}

CATEGORY_ORDER: tuple[CareCategory, ...] = (
    "childcare",
    "eldercare",
    "household",
    "support",
)


def get_illustrative_rates() -> list[CategoryRateInfo]:
    """Return illustrative starter rates in canonical category order."""
    return [CATEGORY_RATES[cat] for cat in CATEGORY_ORDER]
