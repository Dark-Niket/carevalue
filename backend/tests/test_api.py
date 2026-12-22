"""API integration tests for CareWeave FastAPI endpoints."""

import asyncio
from pathlib import Path
from typing import Any

import httpx
import pytest

from app.db.database import init_db
from app.main import create_app


def _request(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
    method: str,
    url: str,
    **kwargs: Any,
) -> httpx.Response:
    """Execute an ASGI request against the FastAPI app without opening sockets."""
    db_path = tmp_path / "api_test.db"
    monkeypatch.setenv("CAREWEAVE_DB_PATH", str(db_path))
    init_db(db_path)
    app = create_app()

    async def _run() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://testserver"
        ) as client:
            return await client.request(method, url, **kwargs)

    return asyncio.run(_run())


def test_health_endpoint(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify GET /health matches CAREWEAVE.md contract."""
    res = _request(tmp_path, monkeypatch, "GET", "/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "service": "careweave-api"}


def test_rates_endpoint(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify GET /api/v1/rates returns all four illustrative rates."""
    res = _request(tmp_path, monkeypatch, "GET", "/api/v1/rates")
    assert res.status_code == 200
    body = res.json()

    assert body["currency"] == "INR"
    assert body["rate_basis"] == "illustrative_sample"
    assert "illustrative" in body["disclaimer"].lower()
    assert body["rates"] == [
        {"category": "childcare", "label": "Childcare", "rate_per_hour": 100},
        {"category": "eldercare", "label": "Eldercare", "rate_per_hour": 150},
        {"category": "household", "label": "Household", "rate_per_hour": 80},
        {"category": "support", "label": "Practical support", "rate_per_hour": 100},
    ]


def test_calculate_endpoint_documented_sample(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify POST /api/v1/calculate with the exact CAREWEAVE.md sample payload."""
    payload = {
        "household": {"display_name": "Sample household", "dependants": 3},
        "care_activities": [
            {
                "id": "activity-1",
                "category": "childcare",
                "label": "Child supervision",
                "hours_per_day": 4,
                "rate_per_hour": 100,
                "rate_source": "illustrative_sample",
            },
            {
                "id": "activity-2",
                "category": "eldercare",
                "label": "Daily assistance",
                "hours_per_day": 3,
                "rate_per_hour": 150,
                "rate_source": "illustrative_sample",
            },
            {
                "id": "activity-3",
                "category": "household",
                "label": "Household tasks",
                "hours_per_day": 3,
                "rate_per_hour": 80,
                "rate_source": "illustrative_sample",
            },
        ],
    }

    res = _request(tmp_path, monkeypatch, "POST", "/api/v1/calculate", json=payload)
    assert res.status_code == 200
    body = res.json()

    assert body["currency"] == "INR"
    assert body["period_assumptions"] == {"monthly_days": 30, "annual_days": 365}
    assert body["totals"] == {"daily": 1090, "monthly": 32700, "annual": 397850}
    assert body["total_hours_per_day"] == 10
    assert body["activity_count"] == 3
    assert len(body["category_breakdown"]) == 3
    assert len(body["activity_breakdown"]) == 3


def test_calculate_validation_errors(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify invalid hours and unknown categories return 422 with detail string."""
    bad_hours = _request(
        tmp_path,
        monkeypatch,
        "POST",
        "/api/v1/calculate",
        json={
            "household": {"display_name": "Test", "dependants": 1},
            "care_activities": [
                {
                    "id": "1",
                    "category": "childcare",
                    "label": "Test",
                    "hours_per_day": 25,
                    "rate_per_hour": 100,
                    "rate_source": "illustrative_sample",
                }
            ],
        },
    )
    assert bad_hours.status_code == 422
    assert isinstance(bad_hours.json()["detail"], str)

    bad_category = _request(
        tmp_path,
        monkeypatch,
        "POST",
        "/api/v1/calculate",
        json={
            "household": {"display_name": "Test", "dependants": 1},
            "care_activities": [
                {
                    "id": "1",
                    "category": "invalid_cat",
                    "label": "Test",
                    "hours_per_day": 2,
                    "rate_per_hour": 100,
                    "rate_source": "illustrative_sample",
                }
            ],
        },
    )
    assert bad_category.status_code == 422
    assert isinstance(bad_category.json()["detail"], str)


def test_benefit_scenarios_endpoint(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify POST /api/v1/benefit-scenarios for lump-sum, zero cost, and invalid benefit."""
    ok_res = _request(
        tmp_path,
        monkeypatch,
        "POST",
        "/api/v1/benefit-scenarios",
        json={
            "estimated_monthly_replacement_cost": 32700,
            "benefit_amount": 500000,
            "payment_style": "lump_sum",
        },
    )
    assert ok_res.status_code == 200
    assert ok_res.json()["estimated_coverage_months"] == 15.29

    zero_res = _request(
        tmp_path,
        monkeypatch,
        "POST",
        "/api/v1/benefit-scenarios",
        json={
            "estimated_monthly_replacement_cost": 0,
            "benefit_amount": 500000,
            "payment_style": "lump_sum",
        },
    )
    assert zero_res.status_code == 200
    assert zero_res.json()["estimated_coverage_months"] is None
    assert zero_res.json()["explanation"]

    bad_res = _request(
        tmp_path,
        monkeypatch,
        "POST",
        "/api/v1/benefit-scenarios",
        json={
            "estimated_monthly_replacement_cost": 32700,
            "benefit_amount": -100,
            "payment_style": "lump_sum",
        },
    )
    assert bad_res.status_code == 422
    assert isinstance(bad_res.json()["detail"], str)


def test_cors_allows_local_vite_origin(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify CORS headers allow requests from http://localhost:5173."""
    res = _request(
        tmp_path,
        monkeypatch,
        "OPTIONS",
        "/api/v1/calculate",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_get_persisted_assessments_and_scenarios_endpoints(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Verify GET endpoints return persisted assessments/scenarios and 404 when missing."""
    db_path = tmp_path / "history_test.db"
    monkeypatch.setenv("CAREWEAVE_DB_PATH", str(db_path))
    init_db(db_path)
    app = create_app()

    async def _run() -> None:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://testserver"
        ) as client:
            calc_res = await client.post(
                "/api/v1/calculate",
                json={
                    "household": {"display_name": "History Test", "dependants": 2},
                    "care_activities": [
                        {
                            "id": "a1",
                            "category": "childcare",
                            "label": "Supervision",
                            "hours_per_day": 4,
                            "rate_per_hour": 100,
                            "rate_source": "illustrative_sample",
                        }
                    ],
                },
            )
            assert calc_res.status_code == 200

            list_res = await client.get("/api/v1/assessments")
            assert list_res.status_code == 200
            items = list_res.json()
            assert len(items) == 1
            assessment_id = items[0]["id"]
            assert items[0]["display_name"] == "History Test"
            assert items[0]["daily_total"] == 400

            detail_res = await client.get(f"/api/v1/assessments/{assessment_id}")
            assert detail_res.status_code == 200
            assert detail_res.json()["calculation"]["totals"]["daily"] == 400

            missing_assessment = await client.get("/api/v1/assessments/does-not-exist")
            assert missing_assessment.status_code == 404
            assert missing_assessment.json() == {"detail": "Assessment not found."}

            ben_res = await client.post(
                "/api/v1/benefit-scenarios",
                json={
                    "estimated_monthly_replacement_cost": 12000,
                    "benefit_amount": 300000,
                    "payment_style": "lump_sum",
                },
            )
            assert ben_res.status_code == 200

            ben_list = await client.get("/api/v1/benefit-scenarios")
            assert ben_list.status_code == 200
            scenarios = ben_list.json()
            assert len(scenarios) == 1
            scenario_id = scenarios[0]["id"]
            assert scenarios[0]["estimated_coverage_months"] == 25.0

            ben_detail = await client.get(f"/api/v1/benefit-scenarios/{scenario_id}")
            assert ben_detail.status_code == 200
            assert ben_detail.json()["benefit_amount"] == 300000

            missing_scenario = await client.get(
                "/api/v1/benefit-scenarios/does-not-exist"
            )
            assert missing_scenario.status_code == 404
            assert missing_scenario.json() == {"detail": "Benefit scenario not found."}

    asyncio.run(_run())
