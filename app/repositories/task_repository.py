from __future__ import annotations

from datetime import datetime, timezone
import sqlite3
from typing import Any

from app.repositories.common import row_to_dict, rows_to_dicts

ALLOWED_TASK_UPDATE_FIELDS = frozenset({"title", "project_id", "priority", "status", "due_date"})


def create_task(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    project_id = params.get("project_id")
    priority = params["priority"]
    due_date = params.get("due_date")
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(title, str):
        return {}
    if not isinstance(priority, str):
        return {}

    cursor = connection.execute(
        """
        INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at)
        VALUES (?, ?, ?, 'todo', ?, NULL, NULL, ?)
        """,
        (project_id, title, priority, due_date, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}


def list_tasks(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    status = params.get("status")
    priority = params.get("priority")
    project_id = params.get("project_id")
    if not isinstance(connection, sqlite3.Connection):
        return []

    query = "SELECT * FROM tasks WHERE 1=1"
    values: list[Any] = []

    if status:
        query += " AND status = ?"
        values.append(status)
    if priority:
        query += " AND priority = ?"
        values.append(priority)
    if project_id is not None:
        query += " AND project_id = ?"
        values.append(project_id)

    query += " ORDER BY CASE status WHEN 'todo' THEN 1 WHEN 'doing' THEN 2 WHEN 'done' THEN 3 ELSE 4 END, due_date IS NULL, due_date"
    rows = connection.execute(query, tuple(values)).fetchall()
    return rows_to_dicts(rows)


def get_task_by_id(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    task_id = params["task_id"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(task_id, int):
        return None
    row = connection.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return row_to_dict(row)


def update_task(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    task_id = params["task_id"]
    changes = params["changes"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(task_id, int):
        return None
    if not isinstance(changes, dict):
        return None

    if not changes:
        return get_task_by_id({"connection": connection, "task_id": task_id})
    if not set(changes).issubset(ALLOWED_TASK_UPDATE_FIELDS):
        return None

    set_clauses: list[str] = []
    values: list[Any] = []
    for key, value in changes.items():
        set_clauses.append(f"{key} = ?")
        values.append(value)

    values.append(task_id)
    query = f"UPDATE tasks SET {', '.join(set_clauses)} WHERE id = ?"
    connection.execute(query, tuple(values))
    connection.commit()
    return get_task_by_id({"connection": connection, "task_id": task_id})


def upsert_task_timebox(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    task_id = params["task_id"]
    scheduled_start = params["scheduled_start"]
    estimated_minutes = params["estimated_minutes"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(task_id, int):
        return None

    connection.execute(
        "UPDATE tasks SET scheduled_start = ?, estimated_minutes = ? WHERE id = ?",
        (scheduled_start, estimated_minutes, task_id),
    )
    connection.commit()
    return get_task_by_id({"connection": connection, "task_id": task_id})
