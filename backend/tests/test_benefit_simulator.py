"""Unit tests for the CareWeave benefit-design simulator."""

from decimal import Decimal
from pydantic import ValidationError
import pytest

from app.schemas.careweave import BenefitScenarioRequest
from app.services.benefit_simulator import simulate_benefit_scenario


def test_lump_sum_benefit_coverage_months() -> None:
    """Verify lump-sum coverage duration matches documented example (15.29 months)."""
    req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("32700"),
        benefit_amount=Decimal("500000"),
        payment_style="lump_sum",
    )
    res = simulate_benefit_scenario(req)

    assert res.currency == "INR"
    assert res.benefit_amount == 500000
    assert res.estimated_monthly_replacement_cost == 32700
    assert res.estimated_coverage_months == 15.29
    assert res.explanation is None
    assert "illustrative" in res.disclaimer.lower()


def test_monthly_support_benefit_coverage() -> None:
    """Verify monthly_support mode divides benefit amount by monthly support payout."""
    req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("32700"),
        benefit_amount=Decimal("500000"),
        payment_style="monthly_support",
        monthly_support_amount=Decimal("25000"),
    )
    res = simulate_benefit_scenario(req)

    assert res.estimated_coverage_months == 20.0
    assert any("25,000" in item for item in res.assumptions)


def test_zero_monthly_replacement_cost_safe_null() -> None:
    """Return null coverage and explanation instead of dividing by zero."""
    req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("0"),
        benefit_amount=Decimal("500000"),
        payment_style="lump_sum",
    )
    res = simulate_benefit_scenario(req)

    assert res.estimated_coverage_months is None
    assert res.explanation is not None
    assert "₹0" in res.explanation


def test_zero_monthly_support_amount_safe_null() -> None:
    """Return null coverage when monthly_support_amount is zero."""
    req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("32700"),
        benefit_amount=Decimal("500000"),
        payment_style="monthly_support",
        monthly_support_amount=Decimal("0"),
    )
    res = simulate_benefit_scenario(req)

    assert res.estimated_coverage_months is None
    assert res.explanation is not None


def test_large_benefit_amount() -> None:
    """Verify large benefit amounts calculate accurately without overflow."""
    req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("32700"),
        benefit_amount=Decimal("100000000"),
        payment_style="lump_sum",
    )
    res = simulate_benefit_scenario(req)
    assert res.estimated_coverage_months == 3058.1


@pytest.mark.parametrize("bad_amount", [0, -50000, float("nan"), float("inf")])
def test_invalid_benefit_amount_rejected(bad_amount: float) -> None:
    """Reject zero, negative, NaN, and infinite benefit amounts."""
    with pytest.raises(ValidationError):
        BenefitScenarioRequest(
            estimated_monthly_replacement_cost=Decimal("32700"),
            benefit_amount=bad_amount,  # type: ignore[arg-type]
            payment_style="lump_sum",
        )
