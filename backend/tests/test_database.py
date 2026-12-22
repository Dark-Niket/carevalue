"""Tests for lightweight SQLite persistence."""

from decimal import Decimal
from pathlib import Path

from app.db.database import (
    get_assessment_by_id,
    get_benefit_scenario_by_id,
    get_connection,
    init_db,
    list_assessments,
    list_benefit_scenarios,
    save_assessment_snapshot,
    save_benefit_scenario,
)
from app.schemas.careweave import (
    BenefitScenarioRequest,
    CalculateRequest,
    CareActivityInput,
    HouseholdInput,
)
from app.services.benefit_simulator import simulate_benefit_scenario
from app.services.calculation import calculate_replacement_costs


def test_sqlite_init_and_snapshot_persistence(tmp_path: Path) -> None:
    """Verify SQLite tables are created and assessment/scenario rows persist."""
    db_path = tmp_path / "test_careweave.db"
    init_db(db_path)

    calc_req = CalculateRequest(
        household=HouseholdInput(display_name="DB Test", dependants=2),
        care_activities=[
            CareActivityInput(
                id="act-1",
                category="childcare",
                label="Supervision",
                hours_per_day=Decimal("4"),
                rate_per_hour=Decimal("100"),
                rate_source="illustrative_sample",
            )
        ],
    )
    calc_res = calculate_replacement_costs(calc_req)
    assessment_id = save_assessment_snapshot(db_path, calc_req, calc_res)

    ben_req = BenefitScenarioRequest(
        estimated_monthly_replacement_cost=Decimal("12000"),
        benefit_amount=Decimal("300000"),
        payment_style="lump_sum",
    )
    ben_res = simulate_benefit_scenario(ben_req)
    scenario_id = save_benefit_scenario(db_path, ben_req, ben_res, assessment_id)

    with get_connection(db_path) as conn:
        households = conn.execute("SELECT * FROM households").fetchall()
        activities = conn.execute("SELECT * FROM care_activities").fetchall()
        assessments = conn.execute("SELECT * FROM assessments").fetchall()
        scenarios = conn.execute("SELECT * FROM benefit_scenarios").fetchall()

    assert len(households) == 1
    assert households[0]["display_name"] == "DB Test"
    assert len(activities) == 1
    assert len(assessments) == 1
    assert assessments[0]["id"] == assessment_id
    assert assessments[0]["daily_total"] == 400.0
    assert len(scenarios) == 1
    assert scenarios[0]["id"] == scenario_id
    assert scenarios[0]["assessment_id"] == assessment_id

    listed_assessments = list_assessments(db_path)
    assert len(listed_assessments) == 1
    assert listed_assessments[0]["id"] == assessment_id
    assert listed_assessments[0]["daily_total"] == 400

    fetched_assessment = get_assessment_by_id(db_path, assessment_id)
    assert fetched_assessment is not None
    assert fetched_assessment["calculation"]["totals"]["daily"] == 400
    assert get_assessment_by_id(db_path, "missing-id") is None

    listed_scenarios = list_benefit_scenarios(db_path)
    assert len(listed_scenarios) == 1
    assert listed_scenarios[0]["id"] == scenario_id

    fetched_scenario = get_benefit_scenario_by_id(db_path, scenario_id)
    assert fetched_scenario is not None
    assert fetched_scenario["benefit_amount"] == 300000
    assert get_benefit_scenario_by_id(db_path, "missing-id") is None
