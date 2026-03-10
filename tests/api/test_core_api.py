from __future__ import annotations


def test_project_task_and_timebox_flow(client):
    project_response = client.post("/api/v1/projects", json={"name": "V1"})
    assert project_response.status_code == 200
    project_id = project_response.json()["id"]

    task_response = client.post(
        "/api/v1/tasks",
        json={"title": "Ilk task", "project_id": project_id, "priority": "medium"},
    )
    assert task_response.status_code == 200
    task_id = task_response.json()["id"]

    patch_response = client.patch(f"/api/v1/tasks/{task_id}", json={"status": "doing"})
    assert patch_response.status_code == 200
    assert patch_response.json()["status"] == "doing"

    timebox_response = client.post(
        f"/api/v1/tasks/{task_id}/timebox",
        json={"scheduled_start": "2026-03-01T10:00:00Z", "estimated_minutes": 45},
    )
    assert timebox_response.status_code == 200
    assert timebox_response.json()["estimated_minutes"] == 45


def test_habit_summary_and_conflict(client):
    habit_response = client.post("/api/v1/habits", json={"name": "Derin Calisma", "frequency": "daily"})
    assert habit_response.status_code == 200
    habit_id = habit_response.json()["id"]

    checkin_response = client.post(f"/api/v1/habits/{habit_id}/checkins", json={"checkin_date": "2026-03-01"})
    assert checkin_response.status_code == 200

    duplicate_response = client.post(f"/api/v1/habits/{habit_id}/checkins", json={"checkin_date": "2026-03-01"})
    assert duplicate_response.status_code == 409
    assert duplicate_response.json()["details"] == {}

    summary_response = client.get("/api/v1/habits/summary")
    assert summary_response.status_code == 200
    assert len(summary_response.json()["items"]) == 1
