from __future__ import annotations

from datetime import datetime, timedelta, timezone
import sqlite3
from typing import Any

from app.repositories.common import row_to_dict, rows_to_dicts


def count_tasks_due_in_range(params: dict[str, Any]) -> int:
    connection = params["connection"]
    start_date = params["start_date"]
    end_date = params["end_date"]
    if not isinstance(connection, sqlite3.Connection):
        return 0
    row = connection.execute(
        """
        SELECT COUNT(*) AS total_count
        FROM tasks
        WHERE due_date IS NOT NULL
        AND due_date BETWEEN ? AND ?
        AND status != 'archived'
        """,
        (start_date, end_date),
    ).fetchone()
    return int(row["total_count"]) if row else 0


def count_completed_tasks_due_in_range(params: dict[str, Any]) -> int:
    connection = params["connection"]
    start_date = params["start_date"]
    end_date = params["end_date"]
    if not isinstance(connection, sqlite3.Connection):
        return 0
    row = connection.execute(
        """
        SELECT COUNT(*) AS completed_count
        FROM tasks
        WHERE due_date IS NOT NULL
        AND due_date BETWEEN ? AND ?
        AND status = 'done'
        """,
        (start_date, end_date),
    ).fetchone()
    return int(row["completed_count"]) if row else 0


def count_overdue_tasks(params: dict[str, Any]) -> int:
    connection = params["connection"]
    today = params["today"]
    if not isinstance(connection, sqlite3.Connection):
        return 0
    row = connection.execute(
        """
        SELECT COUNT(*) AS overdue_count
        FROM tasks
        WHERE due_date IS NOT NULL
        AND due_date < ?
        AND status NOT IN ('done', 'archived')
        """,
        (today,),
    ).fetchone()
    return int(row["overdue_count"]) if row else 0


def count_tasks_for_today(params: dict[str, Any]) -> int:
    connection = params["connection"]
    today = params["today"]
    if not isinstance(connection, sqlite3.Connection):
        return 0
    row = connection.execute(
        """
        SELECT COUNT(*) AS today_count
        FROM tasks
        WHERE due_date = ?
        AND status IN ('todo', 'doing')
        """,
        (today,),
    ).fetchone()
    return int(row["today_count"]) if row else 0


def count_active_projects(params: dict[str, Any]) -> int:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return 0
    row = connection.execute(
        "SELECT COUNT(*) AS active_count FROM projects WHERE status = 'active'"
    ).fetchone()
    return int(row["active_count"]) if row else 0


def upsert_review_snapshot(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    week_key = params["week_key"]
    completion_rate = params["completion_rate"]
    overdue_count = params["overdue_count"]
    notes = params.get("notes")
    if not isinstance(connection, sqlite3.Connection):
        return {}

    existing = connection.execute(
        "SELECT id FROM review_snapshots WHERE week_key = ?", (week_key,)
    ).fetchone()

    if existing:
        connection.execute(
            """
            UPDATE review_snapshots
            SET completion_rate = ?, overdue_count = ?, notes = ?
            WHERE week_key = ?
            """,
            (completion_rate, overdue_count, notes, week_key),
        )
    else:
        connection.execute(
            """
            INSERT INTO review_snapshots(week_key, completion_rate, overdue_count, notes, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (week_key, completion_rate, overdue_count, notes, datetime.now(timezone.utc).isoformat()),
        )

    connection.commit()
    row = connection.execute("SELECT * FROM review_snapshots WHERE week_key = ?", (week_key,)).fetchone()
    return row_to_dict(row) or {}


def get_last_seven_days_checkin_trend(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    today = params["today"]
    if not isinstance(connection, sqlite3.Connection):
        return []

    today_date = datetime.fromisoformat(f"{today}T00:00:00+00:00").date()
    date_keys = [(today_date - timedelta(days=offset)).isoformat() for offset in range(6, -1, -1)]
    rows = connection.execute(
        """
        SELECT checkin_date, COUNT(*) AS checkin_count
        FROM habit_checkins
        WHERE checkin_date BETWEEN ? AND ?
        GROUP BY checkin_date
        """,
        (date_keys[0], date_keys[-1]),
    ).fetchall()
    counts = {row["checkin_date"]: int(row["checkin_count"]) for row in rows}
    return [{"date": day_key, "count": counts.get(day_key, 0)} for day_key in date_keys]


def get_task_status_breakdown(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return []

    rows = connection.execute(
        """
        SELECT status, COUNT(*) AS status_count
        FROM tasks
        GROUP BY status
        ORDER BY status
        """
    ).fetchall()
    parsed_rows = rows_to_dicts(rows)
    return [{"status": row["status"], "count": int(row["status_count"])} for row in parsed_rows]


def get_habit_checkins(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return []
    rows = connection.execute("SELECT habit_id, checkin_date FROM habit_checkins ORDER BY checkin_date ASC").fetchall()
    return rows_to_dicts(rows)
