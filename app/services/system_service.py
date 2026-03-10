from __future__ import annotations

from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any

from app.core.errors import AppError
from app.core.settings import ensure_system_mutations_enabled


def reset_data(params: dict[str, Any]) -> None:
    ensure_system_mutations_enabled()
    connection = params["connection"]
    connection.execute("DELETE FROM habit_checkins")
    connection.execute("DELETE FROM habits")
    connection.execute("DELETE FROM tasks")
    connection.execute("DELETE FROM projects")
    connection.execute("DELETE FROM areas")
    connection.execute("DELETE FROM resources")
    connection.execute("DELETE FROM inbox_items")
    connection.execute("DELETE FROM archived_items")
    connection.execute("DELETE FROM review_snapshots")
    connection.commit()


def seed_data(params: dict[str, Any]) -> dict[str, str]:
    ensure_system_mutations_enabled()
    connection = params["connection"]
    mode = params.get("mode") or "demo"

    if mode not in {"demo", "empty"}:
        raise AppError(error_code="invalid_seed_mode", message="Seed modu desteklenmiyor.")

    reset_data({"connection": connection})
    if mode == "empty":
        return {"mode": mode, "message": "Sistem temizlendi ve bos baslatildi."}

    seed_path = Path(__file__).resolve().parents[2] / "data" / "seed.json"
    if not seed_path.exists():
        raise AppError(error_code="seed_file_missing", message="Seed dosyasi bulunamadi.")

    seed_payload = json.loads(seed_path.read_text(encoding="utf-8"))

    area_name_to_id: dict[str, int] = {}
    project_name_to_id: dict[str, int] = {}

    for area in seed_payload.get("areas", []):
        cursor = connection.execute(
            "INSERT INTO areas(name, description, created_at) VALUES (?, ?, ?)",
            (area["name"], area.get("description"), datetime.now(timezone.utc).isoformat()),
        )
        area_name_to_id[area["name"]] = int(cursor.lastrowid)

    for project in seed_payload.get("projects", []):
        cursor = connection.execute(
            """
            INSERT INTO projects(name, area_id, status, target_date, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                project["name"],
                area_name_to_id.get(project.get("area_name")),
                project.get("status") or "active",
                project.get("target_date"),
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        project_name_to_id[project["name"]] = int(cursor.lastrowid)

    for task in seed_payload.get("tasks", []):
        connection.execute(
            """
            INSERT INTO tasks(project_id, title, priority, status, due_date, estimated_minutes, scheduled_start, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                project_name_to_id.get(task.get("project_name")),
                task["title"],
                task.get("priority") or "medium",
                task.get("status") or "todo",
                task.get("due_date"),
                task.get("estimated_minutes"),
                task.get("scheduled_start"),
                datetime.now(timezone.utc).isoformat(),
            ),
        )

    for resource in seed_payload.get("resources", []):
        connection.execute(
            """
            INSERT INTO resources(title, kind, link_or_path, tags, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                resource["title"],
                resource.get("kind"),
                resource.get("link_or_path"),
                json.dumps(resource.get("tags", [])),
                datetime.now(timezone.utc).isoformat(),
            ),
        )

    for inbox_item in seed_payload.get("inbox_items", []):
        connection.execute(
            """
            INSERT INTO inbox_items(title, note, captured_at, is_clarified, clarified_type)
            VALUES (?, ?, ?, 0, NULL)
            """,
            (
                inbox_item["title"],
                inbox_item.get("note"),
                datetime.now(timezone.utc).isoformat(),
            ),
        )

    for habit in seed_payload.get("habits", []):
        cursor = connection.execute(
            """
            INSERT INTO habits(name, frequency, is_active, created_at)
            VALUES (?, ?, 1, ?)
            """,
            (habit["name"], habit.get("frequency", "daily"), datetime.now(timezone.utc).isoformat()),
        )
        habit_id = int(cursor.lastrowid)

        for checkin_date in habit.get("checkin_dates", []):
            connection.execute(
                """
                INSERT INTO habit_checkins(habit_id, checkin_date, created_at)
                VALUES (?, ?, ?)
                """,
                (habit_id, checkin_date, datetime.now(timezone.utc).isoformat()),
            )

    connection.commit()
    return {"mode": mode, "message": "Demo verisi yuklendi."}
