from __future__ import annotations


def test_system_mutations_are_disabled_by_default(client):
    seed_response = client.post("/api/v1/system/seed", json={"mode": "demo"})
    assert seed_response.status_code == 403
    assert seed_response.json()["error_code"] == "system_mutations_disabled"

    reset_response = client.post("/api/v1/system/reset")
    assert reset_response.status_code == 403
    assert reset_response.json()["error_code"] == "system_mutations_disabled"


def test_seed_usage_review_and_reset_flow(client, monkeypatch):
    monkeypatch.setenv("PRODUCTIVITY_ENABLE_SYSTEM_MUTATIONS", "1")

    seed_response = client.post("/api/v1/system/seed", json={"mode": "demo"})
    assert seed_response.status_code == 200

    dashboard_response = client.get("/api/v1/dashboard/overview")
    assert dashboard_response.status_code == 200
    assert len(dashboard_response.json()["cards"]) == 4

    review_response = client.get("/api/v1/review/weekly?week=2026-10")
    assert review_response.status_code == 200
    assert review_response.json()["week_key"] == "2026-10"

    reset_response = client.post("/api/v1/system/reset")
    assert reset_response.status_code == 200

    empty_inbox_response = client.get("/api/v1/inbox/items")
    assert empty_inbox_response.status_code == 200
    assert empty_inbox_response.json() == []
