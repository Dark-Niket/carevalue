"""Pure Decimal-safe hypothetical benefit-design simulator for CareWeave."""

from decimal import Decimal, ROUND_HALF_UP

from app.core.config import Settings, get_settings
from app.data.rates import BENEFIT_DISCLAIMER
from app.schemas.careweave import BenefitScenarioRequest, BenefitScenarioResponse
from app.services.calculation import to_clean_number

MONTHS_QUANT = Decimal("0.01")

BASE_ASSUMPTIONS: tuple[str, ...] = (
    "The benefit amount is hypothetical.",
    "The monthly replacement cost is an estimate.",
    "No premium, eligibility, or policy approval is calculated.",
)


def simulate_benefit_scenario(
    request: BenefitScenarioRequest,
    settings: Settings | None = None,
) -> BenefitScenarioResponse:
    """Estimate coverage duration in months for a hypothetical benefit amount.

    Does not calculate premiums, eligibility, underwriting, or policy terms.
    Returns estimated_coverage_months=None with a clear explanation if the
    divisor is zero or non-positive.
    """
    cfg = settings or get_settings()
    benefit_out = to_clean_number(request.benefit_amount)
    monthly_cost_out = to_clean_number(request.estimated_monthly_replacement_cost)

    if request.payment_style == "monthly_support":
        monthly_support = (
            request.monthly_support_amount
            if request.monthly_support_amount is not None
            else request.estimated_monthly_replacement_cost
        )
        if monthly_support <= Decimal("0"):
            return BenefitScenarioResponse(
                currency=cfg.currency,
                benefit_amount=benefit_out,
                estimated_monthly_replacement_cost=monthly_cost_out,
                payment_style=request.payment_style,
                estimated_coverage_months=None,
                assumptions=list(BASE_ASSUMPTIONS),
                disclaimer=BENEFIT_DISCLAIMER,
                explanation=(
                    "Monthly support amount must be greater than ₹0 to calculate "
                    "support duration."
                ),
            )

        months = float(
            (request.benefit_amount / monthly_support).quantize(
                MONTHS_QUANT, rounding=ROUND_HALF_UP
            )
        )
        support_rounded = f"{int(monthly_support.quantize(Decimal('1'), rounding=ROUND_HALF_UP)):,}"
        return BenefitScenarioResponse(
            currency=cfg.currency,
            benefit_amount=benefit_out,
            estimated_monthly_replacement_cost=monthly_cost_out,
            payment_style=request.payment_style,
            estimated_coverage_months=months,
            assumptions=[
                *BASE_ASSUMPTIONS,
                f"Assumes a fixed monthly support payout of ₹{support_rounded}/month.",
            ],
            disclaimer=BENEFIT_DISCLAIMER,
        )

    if request.estimated_monthly_replacement_cost <= Decimal("0"):
        return BenefitScenarioResponse(
            currency=cfg.currency,
            benefit_amount=benefit_out,
            estimated_monthly_replacement_cost=monthly_cost_out,
            payment_style=request.payment_style,
            estimated_coverage_months=None,
            assumptions=list(BASE_ASSUMPTIONS),
            disclaimer=BENEFIT_DISCLAIMER,
            explanation=(
                "Estimated monthly replacement cost is ₹0, so coverage duration "
                "cannot be calculated."
            ),
        )

    coverage_months = float(
        (request.benefit_amount / request.estimated_monthly_replacement_cost).quantize(
            MONTHS_QUANT, rounding=ROUND_HALF_UP
        )
    )
    return BenefitScenarioResponse(
        currency=cfg.currency,
        benefit_amount=benefit_out,
        estimated_monthly_replacement_cost=monthly_cost_out,
        payment_style=request.payment_style,
        estimated_coverage_months=coverage_months,
        assumptions=list(BASE_ASSUMPTIONS),
        disclaimer=BENEFIT_DISCLAIMER,
    )
