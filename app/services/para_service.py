from __future__ import annotations

from typing import Any

from fastapi import status
import sqlite3

from app.core.errors import AppError
from app.repositories.para_repository import (
    ALLOWED_PROJECT_UPDATE_FIELDS,
    area_exists,
    create_archive_event,
    create_area,
    create_project,
    create_resource,
    get_project_by_id,
    get_resource_by_id,
    list_areas,
    list_projects,
    update_project,
)
from app.repositories.task_repository import get_task_by_id, update_task


def create_area_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    description = params.get("description")

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(name, str) or not name.strip():
        raise AppError(error_code="invalid_area_name", message="Alan adi bos olamaz.")

    return create_area({"connection": connection, "name": name.strip(), "description": description})


def get_area_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    return list_areas({"connection": connection})


def create_project_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    area_id = params.get("area_id")
    target_date = params.get("target_date")

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(name, str) or not name.strip():
        raise AppError(error_code="invalid_project_name", message="Proje adi bos olamaz.")
    if area_id is not None and not area_exists({"connection": connection, "area_id": area_id}):
        raise AppError(
            error_code="area_not_found",
            message="Secilen alan bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    return create_project(
        {
            "connection": connection,
            "name": name.strip(),
            "area_id": area_id,
            "target_date": target_date,
        }
    )


def get_project_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    include_archived = bool(params.get("include_archived", False))
    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    return list_projects({"connection": connection, "include_archived": include_archived})


def patch_project_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    project_id = params["project_id"]
    payload = params["payload"]

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(payload, dict):
        raise AppError(error_code="invalid_project_payload", message="Proje guncelleme verisi gecersiz.")

    existing_project = get_project_by_id({"connection": connection, "project_id": project_id})
    if existing_project is None:
        raise AppError(
            error_code="project_not_found",
            message="Proje bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    changes = {key: value for key, value in payload.items() if value is not None}
    invalid_fields = sorted(set(changes) - ALLOWED_PROJECT_UPDATE_FIELDS)
    if invalid_fields:
        raise AppError(
            error_code="invalid_project_update_fields",
            message="Proje guncelleme alanlari gecersiz.",
            details={"fields": invalid_fields},
        )
    if "area_id" in changes and not area_exists({"connection": connection, "area_id": changes["area_id"]}):
        raise AppError(
            error_code="area_not_found",
            message="Secilen alan bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    updated_project = update_project({"connection": connection, "project_id": project_id, "changes": changes})
    if updated_project is None:
        raise AppError(
            error_code="project_not_found",
            message="Proje bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )
    return updated_project


def create_resource_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    title = params["title"]
    kind = params.get("kind")
    link_or_path = params.get("link_or_path")
    tags = params.get("tags") or []

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(title, str) or not title.strip():
        raise AppError(error_code="invalid_resource_title", message="Kaynak basligi bos olamaz.")

    return create_resource(
        {
            "connection": connection,
            "title": title.strip(),
            "kind": kind,
            "link_or_path": link_or_path,
            "tags": tags,
        }
    )


def archive_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    item_type = params["item_type"]
    source_id = params["source_id"]

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    if item_type == "project":
        existing_project = get_project_by_id({"connection": connection, "project_id": source_id})
        if existing_project is None:
            raise AppError(
                error_code="project_not_found",
                message="Proje bulunamadi.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        update_project({"connection": connection, "project_id": source_id, "changes": {"status": "archived"}})

    if item_type == "task":
        existing_task = get_task_by_id({"connection": connection, "task_id": source_id})
        if existing_task is None:
            raise AppError(
                error_code="task_not_found",
                message="Task bulunamadi.",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        update_task({"connection": connection, "task_id": source_id, "changes": {"status": "archived"}})

    if item_type == "resource":
        existing_resource = get_resource_by_id({"connection": connection, "resource_id": source_id})
        if existing_resource is None:
            raise AppError(
                error_code="resource_not_found",
                message="Kaynak bulunamadi.",
                status_code=status.HTTP_404_NOT_FOUND,
            )

    return create_archive_event({"connection": connection, "item_type": item_type, "source_id": source_id})
