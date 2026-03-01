from __future__ import annotations

from datetime import datetime, timezone
import sqlite3
from typing import Any

from app.repositories.common import row_to_dict, rows_to_dicts


def create_habit(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    frequency = params.get("frequency") or "daily"
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(name, str):
        return {}

    cursor = connection.execute(
        """
        INSERT INTO habits(name, frequency, is_active, created_at)
        VALUES (?, ?, 1, ?)
        """,
        (name, frequency, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM habits WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}


def list_habits(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    include_inactive = bool(params.get("include_inactive", False))
    if not isinstance(connection, sqlite3.Connection):
        return []

    if include_inactive:
        rows = connection.execute("SELECT * FROM habits ORDER BY created_at DESC").fetchall()
        return rows_to_dicts(rows)

    rows = connection.execute(
        "SELECT * FROM habits WHERE is_active = 1 ORDER BY created_at DESC"
    ).fetchall()
    return rows_to_dicts(rows)


def get_habit_by_id(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    habit_id = params["habit_id"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(habit_id, int):
        return None

    row = connection.execute("SELECT * FROM habits WHERE id = ?", (habit_id,)).fetchone()
    return row_to_dict(row)


def create_habit_checkin(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    habit_id = params["habit_id"]
    checkin_date = params["checkin_date"]
    if not isinstance(connection, sqlite3.Connection):
        return {}

    cursor = connection.execute(
        """
        INSERT INTO habit_checkins(habit_id, checkin_date, created_at)
        VALUES (?, ?, ?)
        """,
        (habit_id, checkin_date, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM habit_checkins WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}


def list_habit_checkins(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    habit_id = params["habit_id"]
    if not isinstance(connection, sqlite3.Connection):
        return []
    if not isinstance(habit_id, int):
        return []

    rows = connection.execute(
        "SELECT * FROM habit_checkins WHERE habit_id = ? ORDER BY checkin_date ASC",
        (habit_id,),
    ).fetchall()
    return rows_to_dicts(rows)
