from __future__ import annotations

from datetime import date
from typing import Any

import sqlite3

from app.core.errors import AppError
from app.repositories.metrics_repository import (
    count_active_projects,
    count_overdue_tasks,
    count_tasks_for_today,
    get_habit_checkins,
    get_last_seven_days_checkin_trend,
    get_task_status_breakdown,
)


def build_dashboard_overview(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    today = params.get("today") or date.today().isoformat()

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    today_tasks = count_tasks_for_today({"connection": connection, "today": today})
    overdue_tasks = count_overdue_tasks({"connection": connection, "today": today})
    active_projects = count_active_projects({"connection": connection})
    longest_streak = calculate_longest_streak({"connection": connection})

    trend = get_last_seven_days_checkin_trend({"connection": connection, "today": today})
    status_breakdown = get_task_status_breakdown({"connection": connection})

    cards = [
        {"key": "today_tasks", "label": "Bugun Gorev", "value": today_tasks},
        {"key": "overdue_tasks", "label": "Geciken", "value": overdue_tasks},
        {"key": "active_projects", "label": "Aktif Proje", "value": active_projects},
        {"key": "longest_streak", "label": "En Uzun Streak", "value": longest_streak},
    ]

    return {
        "cards": cards,
        "weekly_trend": trend,
        "task_status_breakdown": status_breakdown,
    }


def calculate_longest_streak(params: dict[str, Any]) -> int:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return 0

    checkins = get_habit_checkins({"connection": connection})
    grouped_dates: dict[int, list[date]] = {}
    for checkin in checkins:
        habit_id = int(checkin["habit_id"])
        checkin_date = date.fromisoformat(checkin["checkin_date"])
        if habit_id not in grouped_dates:
            grouped_dates[habit_id] = []
        grouped_dates[habit_id].append(checkin_date)

    longest_streak = 0
    for dates in grouped_dates.values():
        sorted_dates = sorted(set(dates))
        if not sorted_dates:
            continue

        current_streak = 1
        best_streak = 1
        for index in range(1, len(sorted_dates)):
            if (sorted_dates[index] - sorted_dates[index - 1]).days == 1:
                current_streak += 1
            else:
                current_streak = 1
            if current_streak > best_streak:
                best_streak = current_streak

        if best_streak > longest_streak:
            longest_streak = best_streak

    return longest_streak
