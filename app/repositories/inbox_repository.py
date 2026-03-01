from __future__ import annotations

from datetime import datetime, timezone
import json
import sqlite3
from typing import Any

from app.repositories.common import row_to_dict, rows_to_dicts


def create_inbox_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    note = params.get("note")
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(title, str):
        return {}

    captured_at = datetime.now(timezone.utc).isoformat()
    cursor = connection.execute(
        """
        INSERT INTO inbox_items(title, note, captured_at, is_clarified, clarified_type)
        VALUES (?, ?, ?, 0, NULL)
        """,
        (title, note, captured_at),
    )
    connection.commit()
    created_row = connection.execute("SELECT * FROM inbox_items WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(created_row) or {}


def list_inbox_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return []
    rows = connection.execute(
        "SELECT * FROM inbox_items ORDER BY is_clarified ASC, captured_at DESC"
    ).fetchall()
    return rows_to_dicts(rows)


def get_inbox_item_by_id(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    inbox_item_id = params["inbox_item_id"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(inbox_item_id, int):
        return None
    row = connection.execute("SELECT * FROM inbox_items WHERE id = ?", (inbox_item_id,)).fetchone()
    return row_to_dict(row)


def mark_inbox_item_clarified(params: dict[str, Any]) -> None:
    connection = params["connection"]
    inbox_item_id = params["inbox_item_id"]
    clarified_type = params["clarified_type"]
    if not isinstance(connection, sqlite3.Connection):
        return
    if not isinstance(inbox_item_id, int):
        return
    if not isinstance(clarified_type, str):
        return
    connection.execute(
        "UPDATE inbox_items SET is_clarified = 1, clarified_type = ? WHERE id = ?",
        (clarified_type, inbox_item_id),
    )
    connection.commit()


def create_task_from_inbox(params: dict[str, Any]) -> int:
    connection = params["connection"]
    title = params["title"]
    priority = params["priority"]
    project_id = params.get("project_id")
    due_date = params.get("due_date")
    if not isinstance(connection, sqlite3.Connection):
        return 0
    if not isinstance(title, str):
        return 0
    if not isinstance(priority, str):
        return 0

    created_at = datetime.now(timezone.utc).isoformat()
    cursor = connection.execute(
        """
        INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at)
        VALUES (?, ?, ?, 'todo', ?, NULL, NULL, ?)
        """,
        (project_id, title, priority, due_date, created_at),
    )
    connection.commit()
    return int(cursor.lastrowid)


def create_project_from_inbox(params: dict[str, Any]) -> int:
    connection = params["connection"]
    title = params["title"]
    area_id = params.get("area_id")
    target_date = params.get("target_date")
    if not isinstance(connection, sqlite3.Connection):
        return 0
    if not isinstance(title, str):
        return 0

    created_at = datetime.now(timezone.utc).isoformat()
    cursor = connection.execute(
        """
        INSERT INTO projects(name, area_id, status, target_date, created_at)
        VALUES (?, ?, 'active', ?, ?)
        """,
        (title, area_id, target_date, created_at),
    )
    connection.commit()
    return int(cursor.lastrowid)


def create_resource_from_inbox(params: dict[str, Any]) -> int:
    connection = params["connection"]
    title = params["title"]
    kind = params.get("kind") or "note"
    link_or_path = params.get("link_or_path")
    tags = params.get("tags") or []
    if not isinstance(connection, sqlite3.Connection):
        return 0
    if not isinstance(title, str):
        return 0

    created_at = datetime.now(timezone.utc).isoformat()
    serialized_tags = json.dumps(tags)
    cursor = connection.execute(
        """
        INSERT INTO resources(title, kind, link_or_path, tags, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (title, kind, link_or_path, serialized_tags, created_at),
    )
    connection.commit()
    return int(cursor.lastrowid)
