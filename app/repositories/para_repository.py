from __future__ import annotations

from datetime import datetime, timezone
import json
import sqlite3
from typing import Any

from app.repositories.common import row_to_dict, rows_to_dicts

ALLOWED_PROJECT_UPDATE_FIELDS = frozenset({"name", "area_id", "status", "target_date"})


def create_area(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    description = params.get("description")
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(name, str):
        return {}

    cursor = connection.execute(
        "INSERT INTO areas(name, description, created_at) VALUES (?, ?, ?)",
        (name, description, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM areas WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}


def list_areas(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        return []
    rows = connection.execute("SELECT * FROM areas ORDER BY created_at DESC").fetchall()
    return rows_to_dicts(rows)


def area_exists(params: dict[str, Any]) -> bool:
    connection = params["connection"]
    area_id = params["area_id"]
    if not isinstance(connection, sqlite3.Connection):
        return False
    if not isinstance(area_id, int):
        return False
    row = connection.execute("SELECT id FROM areas WHERE id = ?", (area_id,)).fetchone()
    return row is not None


def create_project(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    area_id = params.get("area_id")
    target_date = params.get("target_date")
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(name, str):
        return {}

    cursor = connection.execute(
        """
        INSERT INTO projects(name, area_id, status, target_date, created_at)
        VALUES (?, ?, 'active', ?, ?)
        """,
        (name, area_id, target_date, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM projects WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}


def list_projects(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    include_archived = bool(params.get("include_archived", False))
    if not isinstance(connection, sqlite3.Connection):
        return []

    if include_archived:
        rows = connection.execute("SELECT * FROM projects ORDER BY created_at DESC").fetchall()
        return rows_to_dicts(rows)

    rows = connection.execute(
        "SELECT * FROM projects WHERE status != 'archived' ORDER BY created_at DESC"
    ).fetchall()
    return rows_to_dicts(rows)


def get_project_by_id(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    project_id = params["project_id"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(project_id, int):
        return None
    row = connection.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    return row_to_dict(row)


def update_project(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    project_id = params["project_id"]
    changes = params["changes"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(project_id, int):
        return None
    if not isinstance(changes, dict):
        return None

    if not changes:
        return get_project_by_id({"connection": connection, "project_id": project_id})
    if not set(changes).issubset(ALLOWED_PROJECT_UPDATE_FIELDS):
        return None

    set_clauses: list[str] = []
    values: list[Any] = []
    for key, value in changes.items():
        set_clauses.append(f"{key} = ?")
        values.append(value)

    values.append(project_id)
    query = f"UPDATE projects SET {', '.join(set_clauses)} WHERE id = ?"
    connection.execute(query, tuple(values))
    connection.commit()
    return get_project_by_id({"connection": connection, "project_id": project_id})


def create_resource(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    kind = params.get("kind")
    link_or_path = params.get("link_or_path")
    tags = params.get("tags") or []
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(title, str):
        return {}

    cursor = connection.execute(
        """
        INSERT INTO resources(title, kind, link_or_path, tags, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (title, kind, link_or_path, json.dumps(tags), datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM resources WHERE id = ?", (cursor.lastrowid,)).fetchone()
    row_dict = row_to_dict(row) or {}
    if row_dict:
        row_dict["tags"] = json.loads(row_dict["tags"])
    return row_dict


def get_resource_by_id(params: dict[str, Any]) -> dict[str, Any] | None:
    connection = params["connection"]
    resource_id = params["resource_id"]
    if not isinstance(connection, sqlite3.Connection):
        return None
    if not isinstance(resource_id, int):
        return None
    row = connection.execute("SELECT * FROM resources WHERE id = ?", (resource_id,)).fetchone()
    row_dict = row_to_dict(row)
    if row_dict is None:
        return None
    row_dict["tags"] = json.loads(row_dict["tags"])
    return row_dict


def create_archive_event(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    item_type = params["item_type"]
    source_id = params["source_id"]
    if not isinstance(connection, sqlite3.Connection):
        return {}
    if not isinstance(item_type, str):
        return {}
    if not isinstance(source_id, int):
        return {}

    archived_at = datetime.now(timezone.utc).isoformat()
    cursor = connection.execute(
        "INSERT INTO archived_items(item_type, source_id, archived_at) VALUES (?, ?, ?)",
        (item_type, source_id, archived_at),
    )
    connection.commit()
    row = connection.execute("SELECT * FROM archived_items WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return row_to_dict(row) or {}
