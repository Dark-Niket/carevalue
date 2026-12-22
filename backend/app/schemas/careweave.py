"""Pydantic schemas for CareWeave API contracts."""

from decimal import Decimal
import math
from typing import Literal, Optional, Union

from pydantic import BaseModel, Field, field_validator

CareCategory = Literal["childcare", "eldercare", "household", "support"]
PaymentStyle = Literal["lump_sum", "monthly_support"]
NumberOut = Union[int, float]


def _ensure_finite_decimal(value: object, field_name: str) -> Decimal:
    """Validate that an input is a finite numeric value and convert to Decimal."""
    if isinstance(value, bool):
        raise ValueError(f"{field_name} must be a valid number, not a boolean.")
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        raise ValueError(f"{field_name} must be a finite number.")
    try:
        dec = Decimal(str(value))
    except Exception as exc:
        raise ValueError(f"{field_name} must be a valid finite number.") from exc
    if not dec.is_finite():
        raise ValueError(f"{field_name} must be a finite number.")
    return dec


class HealthResponse(BaseModel):
    """Response schema for GET /health."""

    status: str
    service: str


class SampleRateItem(BaseModel):
    """Single illustrative category rate entry."""

    category: CareCategory
    label: str
    rate_per_hour: NumberOut


class RatesResponse(BaseModel):
    """Response schema for GET /api/v1/rates."""

    currency: str
    rate_basis: str
    disclaimer: str
    rates: list[SampleRateItem]


class HouseholdInput(BaseModel):
    """Minimal non-sensitive household context for calculation."""

    display_name: str = Field(default="Household", max_length=120)
    dependants: int = Field(default=1, ge=0, le=30)

    @field_validator("display_name")
    @classmethod
    def normalize_display_name(cls, v: str) -> str:
        stripped = v.strip()
        return stripped or "Household"


class CareActivityInput(BaseModel):
    """Single caregiving activity submitted for replacement-cost estimation."""

    id: str = Field(min_length=1, max_length=120)
    category: CareCategory
    label: str = Field(default="", max_length=120)
    hours_per_day: Decimal
    rate_per_hour: Decimal
    rate_source: str = Field(default="illustrative_sample", min_length=1, max_length=64)
    notes: Optional[str] = Field(default=None, max_length=300)

    @field_validator("hours_per_day", mode="before")
    @classmethod
    def validate_hours(cls, v: object) -> Decimal:
        dec = _ensure_finite_decimal(v, "hours_per_day")
        if dec <= Decimal("0") or dec > Decimal("24"):
            raise ValueError("hours_per_day must be greater than 0 and no more than 24.")
        return dec

    @field_validator("rate_per_hour", mode="before")
    @classmethod
    def validate_rate(cls, v: object) -> Decimal:
        dec = _ensure_finite_decimal(v, "rate_per_hour")
        if dec < Decimal("0"):
            raise ValueError("rate_per_hour must be 0 or greater.")
        return dec


class CalculateRequest(BaseModel):
    """Request schema for POST /api/v1/calculate."""

    household: HouseholdInput
    care_activities: list[CareActivityInput]


class PeriodAssumptions(BaseModel):
    """Day-count assumptions used for monthly and annual estimates."""

    monthly_days: int
    annual_days: int


class PeriodTotals(BaseModel):
    """Daily, monthly, and annual cost totals."""

    daily: NumberOut
    monthly: NumberOut
    annual: NumberOut


class CategoryBreakdownItem(PeriodTotals):
    """Aggregated replacement-cost breakdown for one care category."""

    category: CareCategory
    label: str


class ActivityBreakdownItem(PeriodTotals):
    """Replacement-cost breakdown for one submitted caregiving activity."""

    activity_id: str
    category: CareCategory
    label: str
    hours_per_day: NumberOut
    rate_per_hour: NumberOut


class CalculateResponse(BaseModel):
    """Response schema for POST /api/v1/calculate."""

    currency: str
    period_assumptions: PeriodAssumptions
    totals: PeriodTotals
    category_breakdown: list[CategoryBreakdownItem]
    activity_breakdown: list[ActivityBreakdownItem]
    total_hours_per_day: NumberOut
    activity_count: int
    disclaimer: str


class BenefitScenarioRequest(BaseModel):
    """Request schema for POST /api/v1/benefit-scenarios."""

    estimated_monthly_replacement_cost: Decimal
    benefit_amount: Decimal
    payment_style: PaymentStyle = "lump_sum"
    monthly_support_amount: Optional[Decimal] = None

    @field_validator("estimated_monthly_replacement_cost", mode="before")
    @classmethod
    def validate_monthly_cost(cls, v: object) -> Decimal:
        dec = _ensure_finite_decimal(v, "estimated_monthly_replacement_cost")
        if dec < Decimal("0"):
            raise ValueError("estimated_monthly_replacement_cost must be 0 or greater.")
        return dec

    @field_validator("benefit_amount", mode="before")
    @classmethod
    def validate_benefit_amount(cls, v: object) -> Decimal:
        dec = _ensure_finite_decimal(v, "benefit_amount")
        if dec <= Decimal("0"):
            raise ValueError("benefit_amount must be greater than 0.")
        return dec

    @field_validator("monthly_support_amount", mode="before")
    @classmethod
    def validate_monthly_support(cls, v: object) -> Optional[Decimal]:
        if v is None:
            return None
        return _ensure_finite_decimal(v, "monthly_support_amount")


class BenefitScenarioResponse(BaseModel):
    """Response schema for POST /api/v1/benefit-scenarios."""

    currency: str
    benefit_amount: NumberOut
    estimated_monthly_replacement_cost: NumberOut
    payment_style: PaymentStyle
    estimated_coverage_months: Optional[float]
    assumptions: list[str]
    disclaimer: str
    explanation: Optional[str] = None


class AssessmentSummaryItem(BaseModel):
    """Summary of a persisted replacement-cost assessment."""

    id: str
    household_id: str
    display_name: str
    dependants: int
    created_at: str
    currency: str
    daily_total: NumberOut
    monthly_total: NumberOut
    annual_total: NumberOut
    total_hours_per_day: NumberOut
    activity_count: int


class AssessmentDetailResponse(AssessmentSummaryItem):
    """Full persisted assessment including the calculation snapshot."""

    calculation: CalculateResponse


class BenefitScenarioRecord(BaseModel):
    """Persisted hypothetical benefit-scenario record."""

    id: str
    assessment_id: Optional[str] = None
    benefit_amount: NumberOut
    estimated_monthly_replacement_cost: NumberOut
    payment_style: PaymentStyle
    estimated_coverage_months: Optional[float] = None
    created_at: str
