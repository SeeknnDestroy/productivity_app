from __future__ import annotations

from typing import Any

from fastapi import status
import sqlite3

from app.core.errors import AppError
from app.repositories.para_repository import get_project_by_id
from app.repositories.task_repository import (
    ALLOWED_TASK_UPDATE_FIELDS,
    create_task,
    get_task_by_id,
    list_tasks,
    update_task,
    upsert_task_timebox,
)


def create_task_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    project_id = params.get("project_id")
    priority = params["priority"]
    due_date = params.get("due_date")

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(title, str) or not title.strip():
        raise AppError(error_code="invalid_task_title", message="Task basligi bos olamaz.")
    if project_id is not None and get_project_by_id({"connection": connection, "project_id": project_id}) is None:
        raise AppError(
            error_code="project_not_found",
            message="Task icin secilen proje bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    return create_task(
        {
            "connection": connection,
            "title": title.strip(),
            "project_id": project_id,
            "priority": priority,
            "due_date": due_date,
        }
    )


def get_task_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    status_filter = params.get("status")
    priority_filter = params.get("priority")
    project_id = params.get("project_id")

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    return list_tasks(
        {
            "connection": connection,
            "status": status_filter,
            "priority": priority_filter,
            "project_id": project_id,
        }
    )


def patch_task_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    task_id = params["task_id"]
    payload = params["payload"]

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(payload, dict):
        raise AppError(error_code="invalid_task_payload", message="Task guncelleme verisi gecersiz.")

    existing_task = get_task_by_id({"connection": connection, "task_id": task_id})
    if existing_task is None:
        raise AppError(
            error_code="task_not_found",
            message="Task bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    changes = {key: value for key, value in payload.items() if value is not None}
    invalid_fields = sorted(set(changes) - ALLOWED_TASK_UPDATE_FIELDS)
    if invalid_fields:
        raise AppError(
            error_code="invalid_task_update_fields",
            message="Task guncelleme alanlari gecersiz.",
            details={"fields": invalid_fields},
        )
    if "project_id" in changes and changes["project_id"] is not None:
        related_project = get_project_by_id({"connection": connection, "project_id": changes["project_id"]})
        if related_project is None:
            raise AppError(
                error_code="project_not_found",
                message="Task icin secilen proje bulunamadi.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

    updated_task = update_task({"connection": connection, "task_id": task_id, "changes": changes})
    if updated_task is None:
        raise AppError(
            error_code="task_not_found",
            message="Task bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    return updated_task


def create_task_timebox(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    task_id = params["task_id"]
    scheduled_start = params["scheduled_start"]
    estimated_minutes = params["estimated_minutes"]

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    existing_task = get_task_by_id({"connection": connection, "task_id": task_id})
    if existing_task is None:
        raise AppError(
            error_code="task_not_found",
            message="Task bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    updated_task = upsert_task_timebox(
        {
            "connection": connection,
            "task_id": task_id,
            "scheduled_start": scheduled_start,
            "estimated_minutes": estimated_minutes,
        }
    )
    if updated_task is None:
        raise AppError(
            error_code="task_not_found",
            message="Task bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return updated_task
