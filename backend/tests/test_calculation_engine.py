"""Unit tests for the CareWeave replacement-cost calculation engine."""

from decimal import Decimal
from pydantic import ValidationError
import pytest

from app.schemas.careweave import CalculateRequest, CareActivityInput, HouseholdInput
from app.services.calculation import calculate_replacement_costs


def test_documented_sample_calculation() -> None:
    """Verify the mandatory CAREWEAVE.md sample fixture totals and breakdowns."""
    request = CalculateRequest(
        household=HouseholdInput(display_name="Sample household", dependants=3),
        care_activities=[
            CareActivityInput(
                id="activity-1",
                category="childcare",
                label="Child supervision",
                hours_per_day=Decimal("4"),
                rate_per_hour=Decimal("100"),
                rate_source="illustrative_sample",
            ),
            CareActivityInput(
                id="activity-2",
                category="eldercare",
                label="Daily assistance",
                hours_per_day=Decimal("3"),
                rate_per_hour=Decimal("150"),
                rate_source="illustrative_sample",
            ),
            CareActivityInput(
                id="activity-3",
                category="household",
                label="Household tasks",
                hours_per_day=Decimal("3"),
                rate_per_hour=Decimal("80"),
                rate_source="illustrative_sample",
            ),
        ],
    )

    result = calculate_replacement_costs(request)

    assert result.currency == "INR"
    assert result.period_assumptions.monthly_days == 30
    assert result.period_assumptions.annual_days == 365

    assert result.totals.daily == 1090
    assert result.totals.monthly == 32700
    assert result.totals.annual == 397850
    assert result.total_hours_per_day == 10
    assert result.activity_count == 3

    by_cat = {item.category: item for item in result.category_breakdown}
    assert by_cat["childcare"].daily == 400
    assert by_cat["childcare"].monthly == 12000
    assert by_cat["childcare"].annual == 146000

    assert by_cat["eldercare"].daily == 450
    assert by_cat["eldercare"].monthly == 13500
    assert by_cat["eldercare"].annual == 164250

    assert by_cat["household"].daily == 240
    assert by_cat["household"].monthly == 7200
    assert by_cat["household"].annual == 87600


def test_single_activity_and_default_label() -> None:
    """Verify single-activity calculation and category default label fallback."""
    request = CalculateRequest(
        household=HouseholdInput(display_name="", dependants=1),
        care_activities=[
            CareActivityInput(
                id="a-1",
                category="support",
                label="   ",
                hours_per_day=Decimal("1.5"),
                rate_per_hour=Decimal("95"),
                rate_source="user_provided",
            )
        ],
    )

    result = calculate_replacement_costs(request)

    assert result.totals.daily == 142.5
    assert result.totals.monthly == 4275
    assert result.totals.annual == 52012.5
    assert result.activity_breakdown[0].label == "Practical support"


def test_multiple_activities_same_category_aggregate() -> None:
    """Verify multiple activities in the same category sum cleanly."""
    request = CalculateRequest(
        household=HouseholdInput(display_name="Multi", dependants=2),
        care_activities=[
            CareActivityInput(
                id="c1",
                category="childcare",
                label="Morning routine",
                hours_per_day=Decimal("2"),
                rate_per_hour=Decimal("100"),
                rate_source="illustrative_sample",
            ),
            CareActivityInput(
                id="c2",
                category="childcare",
                label="Evening homework",
                hours_per_day=Decimal("2.5"),
                rate_per_hour=Decimal("120"),
                rate_source="user_provided",
            ),
        ],
    )

    result = calculate_replacement_costs(request)

    assert result.activity_count == 2
    assert len(result.category_breakdown) == 1
    assert result.category_breakdown[0].daily == 500
    assert result.category_breakdown[0].monthly == 15000
    assert result.category_breakdown[0].annual == 182500
    assert result.total_hours_per_day == 4.5


def test_zero_rate_and_empty_activities() -> None:
    """Verify zero hourly rate and empty activity arrays return zero totals safely."""
    zero_rate_req = CalculateRequest(
        household=HouseholdInput(display_name="Zero rate", dependants=1),
        care_activities=[
            CareActivityInput(
                id="z1",
                category="household",
                label="Unpriced task",
                hours_per_day=Decimal("3"),
                rate_per_hour=Decimal("0"),
                rate_source="user_provided",
            )
        ],
    )
    zero_rate_res = calculate_replacement_costs(zero_rate_req)
    assert zero_rate_res.totals.daily == 0
    assert zero_rate_res.totals.monthly == 0
    assert zero_rate_res.totals.annual == 0
    assert zero_rate_res.total_hours_per_day == 3

    empty_req = CalculateRequest(
        household=HouseholdInput(display_name="Empty", dependants=0),
        care_activities=[],
    )
    empty_res = calculate_replacement_costs(empty_req)
    assert empty_res.activity_count == 0
    assert empty_res.totals.daily == 0
    assert empty_res.category_breakdown == []
    assert empty_res.activity_breakdown == []


def test_large_numeric_values() -> None:
    """Verify large hourly rates do not overflow or lose Decimal precision."""
    request = CalculateRequest(
        household=HouseholdInput(display_name="Large", dependants=2),
        care_activities=[
            CareActivityInput(
                id="lg-1",
                category="eldercare",
                label="Specialized nursing support",
                hours_per_day=Decimal("24"),
                rate_per_hour=Decimal("100000"),
                rate_source="user_provided",
            )
        ],
    )

    result = calculate_replacement_costs(request)
    assert result.totals.daily == 2400000
    assert result.totals.monthly == 72000000
    assert result.totals.annual == 876000000


@pytest.mark.parametrize("bad_hours", [0, -1, 24.5, float("nan"), float("inf")])
def test_invalid_hours_rejected(bad_hours: float) -> None:
    """Reject zero, negative, > 24, NaN, and infinite hours."""
    with pytest.raises(ValidationError):
        CareActivityInput(
            id="bad-h",
            category="childcare",
            label="Test",
            hours_per_day=bad_hours,  # type: ignore[arg-type]
            rate_per_hour=Decimal("100"),
            rate_source="illustrative_sample",
        )


@pytest.mark.parametrize("bad_rate", [-1, -0.01, float("nan"), float("inf")])
def test_invalid_rates_rejected(bad_rate: float) -> None:
    """Reject negative, NaN, and infinite hourly rates."""
    with pytest.raises(ValidationError):
        CareActivityInput(
            id="bad-r",
            category="childcare",
            label="Test",
            hours_per_day=Decimal("2"),
            rate_per_hour=bad_rate,  # type: ignore[arg-type]
            rate_source="illustrative_sample",
        )


def test_unknown_category_rejected() -> None:
    """Reject categories outside the canonical four values."""
    with pytest.raises(ValidationError):
        CareActivityInput(
            id="bad-cat",
            category="medical",  # type: ignore[arg-type]
            label="Test",
            hours_per_day=Decimal("2"),
            rate_per_hour=Decimal("100"),
            rate_source="illustrative_sample",
        )
