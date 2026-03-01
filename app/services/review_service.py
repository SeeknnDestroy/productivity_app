from __future__ import annotations

from datetime import date
from typing import Any

import sqlite3

from app.core.date_utils import get_week_bounds_from_key, get_week_key_from_date
from app.core.errors import AppError
from app.repositories.metrics_repository import (
    count_active_projects,
    count_completed_tasks_due_in_range,
    count_overdue_tasks,
    count_tasks_due_in_range,
    upsert_review_snapshot,
)


def build_weekly_review(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    requested_week = params.get("week_key")
    today = params.get("today") or date.today().isoformat()

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    week_key = requested_week or get_week_key_from_date({"selected_date": date.today()})
    start_date, end_date = get_week_bounds_from_key({"week_key": week_key})

    total_tasks = count_tasks_due_in_range(
        {
            "connection": connection,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
        }
    )
    completed_tasks = count_completed_tasks_due_in_range(
        {
            "connection": connection,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat(),
        }
    )
    overdue_count = count_overdue_tasks({"connection": connection, "today": today})
    active_projects = count_active_projects({"connection": connection})

    completion_rate = 0.0
    if total_tasks > 0:
        completion_rate = round((completed_tasks / total_tasks) * 100, 2)

    carry_over_count = max(total_tasks - completed_tasks, 0)
    checklist = [
        {"label": "Tamamlanan gorevler", "value": str(completed_tasks)},
        {"label": "Tasinacak gorevler", "value": str(carry_over_count)},
        {"label": "Aktif proje sayisi", "value": str(active_projects)},
        {"label": "Geciken gorevler", "value": str(overdue_count)},
    ]

    upsert_review_snapshot(
        {
            "connection": connection,
            "week_key": week_key,
            "completion_rate": completion_rate,
            "overdue_count": overdue_count,
            "notes": f"Week {week_key} otomatik ozet",
        }
    )

    return {
        "week_key": week_key,
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "completion_rate": completion_rate,
        "overdue_count": overdue_count,
        "completed_count": completed_tasks,
        "carry_over_count": carry_over_count,
        "active_projects": active_projects,
        "checklist": checklist,
    }
