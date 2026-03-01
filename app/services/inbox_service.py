from __future__ import annotations

from typing import Any

from fastapi import status
import sqlite3

from app.core.errors import AppError
from app.repositories.inbox_repository import (
    create_inbox_item,
    create_project_from_inbox,
    create_resource_from_inbox,
    create_task_from_inbox,
    get_inbox_item_by_id,
    list_inbox_items,
    mark_inbox_item_clarified,
)


def capture_inbox_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    note = params.get("note")
    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(title, str) or not title.strip():
        raise AppError(error_code="invalid_title", message="Baslik bos olamaz.")

    created_item = create_inbox_item({"connection": connection, "title": title.strip(), "note": note})
    return normalize_inbox_item({"item": created_item})


def get_inbox_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    rows = list_inbox_items({"connection": connection})
    return [normalize_inbox_item({"item": row}) for row in rows]


def clarify_inbox_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    inbox_item_id = params["inbox_item_id"]
    target_type = params["target_type"]
    payload = params.get("payload") or {}

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(inbox_item_id, int):
        raise AppError(error_code="invalid_inbox_item", message="Inbox kaydi gecersiz.")
    if target_type not in {"task", "project", "resource"}:
        raise AppError(error_code="invalid_target_type", message="Hedef tip desteklenmiyor.")

    inbox_item = get_inbox_item_by_id({"connection": connection, "inbox_item_id": inbox_item_id})
    if inbox_item is None:
        raise AppError(
            error_code="inbox_item_not_found",
            message="Inbox kaydi bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    if inbox_item["is_clarified"]:
        raise AppError(
            error_code="inbox_item_already_clarified",
            message="Bu kayit daha once netlestirildi.",
            status_code=status.HTTP_409_CONFLICT,
        )

    created_id = create_target_from_payload(
        {
            "connection": connection,
            "target_type": target_type,
            "title": payload.get("title") or inbox_item["title"],
            "payload": payload,
        }
    )

    mark_inbox_item_clarified(
        {"connection": connection, "inbox_item_id": inbox_item_id, "clarified_type": target_type}
    )

    return {
        "inbox_item_id": inbox_item_id,
        "created_type": target_type,
        "created_id": created_id,
    }


def create_target_from_payload(params: dict[str, Any]) -> int:
    connection = params["connection"]
    target_type = params["target_type"]
    title = params["title"]
    payload = params["payload"]

    if target_type == "task":
        return create_task_from_inbox(
            {
                "connection": connection,
                "title": title,
                "priority": payload.get("priority", "medium"),
                "project_id": payload.get("project_id"),
                "due_date": payload.get("due_date"),
            }
        )

    if target_type == "project":
        return create_project_from_inbox(
            {
                "connection": connection,
                "title": title,
                "area_id": payload.get("area_id"),
                "target_date": payload.get("target_date"),
            }
        )

    return create_resource_from_inbox(
        {
            "connection": connection,
            "title": title,
            "kind": payload.get("kind"),
            "link_or_path": payload.get("link_or_path"),
            "tags": payload.get("tags", []),
        }
    )


def normalize_inbox_item(params: dict[str, Any]) -> dict[str, Any]:
    item = params["item"]
    return {
        "id": int(item["id"]),
        "title": item["title"],
        "note": item["note"],
        "captured_at": item["captured_at"],
        "is_clarified": bool(item["is_clarified"]),
        "clarified_type": item["clarified_type"],
    }
