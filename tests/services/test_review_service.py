from __future__ import annotations

from app.services.review_service import build_weekly_review


def test_weekly_review_metrics_are_deterministic(db_connection):
    db_connection.execute(
        "INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at) VALUES (NULL, 'T1', 'high', 'done', '2026-03-03', NULL, NULL, '2026-03-01T00:00:00Z')"
    )
    db_connection.execute(
        "INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at) VALUES (NULL, 'T2', 'medium', 'todo', '2026-03-05', NULL, NULL, '2026-03-01T00:00:00Z')"
    )
    db_connection.execute(
        "INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at) VALUES (NULL, 'Late', 'low', 'todo', '2026-02-20', NULL, NULL, '2026-03-01T00:00:00Z')"
    )
    db_connection.commit()

    summary = build_weekly_review(
        {
            "connection": db_connection,
            "week_key": "2026-10",
            "today": "2026-03-10",
        }
    )

    assert summary["week_key"] == "2026-10"
    assert summary["completed_count"] == 1
    assert summary["carry_over_count"] == 1
    assert summary["completion_rate"] == 50.0
    assert summary["overdue_count"] == 2
