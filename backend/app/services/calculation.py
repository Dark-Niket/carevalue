"""Pure Decimal-safe replacement-cost calculation engine for CareWeave."""

from decimal import Decimal, ROUND_HALF_UP
from typing import Union

from app.core.config import Settings, get_settings
from app.data.rates import (
    CALCULATION_DISCLAIMER,
    CATEGORY_ORDER,
    CATEGORY_RATES,
)
from app.schemas.careweave import (
    ActivityBreakdownItem,
    CalculateRequest,
    CalculateResponse,
    CareCategory,
    CategoryBreakdownItem,
    PeriodAssumptions,
    PeriodTotals,
)

CURRENCY_QUANT = Decimal("0.01")


def quantize_currency(value: Decimal) -> Decimal:
    """Round a Decimal currency amount to 2 decimal places using ROUND_HALF_UP."""
    return value.quantize(CURRENCY_QUANT, rounding=ROUND_HALF_UP)


def to_clean_number(value: Decimal) -> Union[int, float]:
    """Convert a quantized Decimal to int when integral, otherwise float."""
    q = quantize_currency(value)
    if q == q.to_integral_value():
        return int(q)
    return float(q)


def calculate_replacement_costs(
    request: CalculateRequest,
    settings: Settings | None = None,
) -> CalculateResponse:
    """Calculate activity-level, category-level, and total replacement costs.

    Formulas (from CAREWEAVE.md):
        daily_cost   = hours_per_day * rate_per_hour
        monthly_cost = daily_cost * 30
        annual_cost  = daily_cost * 365
    """
    cfg = settings or get_settings()
    monthly_days = Decimal(cfg.monthly_days_assumption)
    annual_days = Decimal(cfg.annual_days_assumption)

    if not request.care_activities:
        return CalculateResponse(
            currency=cfg.currency,
            period_assumptions=PeriodAssumptions(
                monthly_days=cfg.monthly_days_assumption,
                annual_days=cfg.annual_days_assumption,
            ),
            totals=PeriodTotals(daily=0, monthly=0, annual=0),
            category_breakdown=[],
            activity_breakdown=[],
            total_hours_per_day=0,
            activity_count=0,
            disclaimer=CALCULATION_DISCLAIMER,
        )

    activity_breakdown: list[ActivityBreakdownItem] = []
    category_daily_totals: dict[CareCategory, Decimal] = {}
    total_daily = Decimal("0")
    total_hours = Decimal("0")

    for act in request.care_activities:
        cat_meta = CATEGORY_RATES[act.category]
        label = act.label.strip() or cat_meta["default_activity_label"]

        daily_dec = quantize_currency(act.hours_per_day * act.rate_per_hour)
        monthly_dec = quantize_currency(daily_dec * monthly_days)
        annual_dec = quantize_currency(daily_dec * annual_days)

        activity_breakdown.append(
            ActivityBreakdownItem(
                activity_id=act.id,
                category=act.category,
                label=label,
                hours_per_day=to_clean_number(act.hours_per_day),
                rate_per_hour=to_clean_number(act.rate_per_hour),
                daily=to_clean_number(daily_dec),
                monthly=to_clean_number(monthly_dec),
                annual=to_clean_number(annual_dec),
            )
        )

        category_daily_totals[act.category] = (
            category_daily_totals.get(act.category, Decimal("0")) + daily_dec
        )
        total_daily += daily_dec
        total_hours += act.hours_per_day

    category_breakdown: list[CategoryBreakdownItem] = []
    for cat in CATEGORY_ORDER:
        if cat not in category_daily_totals:
            continue
        cat_daily = quantize_currency(category_daily_totals[cat])
        cat_monthly = quantize_currency(cat_daily * monthly_days)
        cat_annual = quantize_currency(cat_daily * annual_days)
        category_breakdown.append(
            CategoryBreakdownItem(
                category=cat,
                label=CATEGORY_RATES[cat]["label"],
                daily=to_clean_number(cat_daily),
                monthly=to_clean_number(cat_monthly),
                annual=to_clean_number(cat_annual),
            )
        )

    total_daily_q = quantize_currency(total_daily)
    total_monthly_q = quantize_currency(total_daily_q * monthly_days)
    total_annual_q = quantize_currency(total_daily_q * annual_days)

    return CalculateResponse(
        currency=cfg.currency,
        period_assumptions=PeriodAssumptions(
            monthly_days=cfg.monthly_days_assumption,
            annual_days=cfg.annual_days_assumption,
        ),
        totals=PeriodTotals(
            daily=to_clean_number(total_daily_q),
            monthly=to_clean_number(total_monthly_q),
            annual=to_clean_number(total_annual_q),
        ),
        category_breakdown=category_breakdown,
        activity_breakdown=activity_breakdown,
        total_hours_per_day=to_clean_number(total_hours),
        activity_count=len(activity_breakdown),
        disclaimer=CALCULATION_DISCLAIMER,
    )
