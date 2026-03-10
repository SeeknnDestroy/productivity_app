from __future__ import annotations

from app.core.errors import AppError
from app.repositories.para_repository import create_project, get_project_by_id, update_project
from app.repositories.task_repository import create_task, get_task_by_id, update_task
from app.services.para_service import patch_project_item
from app.services.task_service import patch_task_item


def test_patch_task_item_rejects_unsupported_fields(db_connection):
    task = create_task({"connection": db_connection, "title": "Guard task", "priority": "medium"})

    try:
        patch_task_item(
            {
                "connection": db_connection,
                "task_id": task["id"],
                "payload": {"title": "Allowed", "created_at": "2026-03-10T12:00:00Z"},
            }
        )
        assert False, "AppError bekleniyordu."
    except AppError as exc:
        assert exc.error_code == "invalid_task_update_fields"
        assert exc.details == {"fields": ["created_at"]}


def test_patch_project_item_rejects_unsupported_fields(db_connection):
    project = create_project({"connection": db_connection, "name": "Guard project"})

    try:
        patch_project_item(
            {
                "connection": db_connection,
                "project_id": project["id"],
                "payload": {"name": "Allowed", "created_at": "2026-03-10T12:00:00Z"},
            }
        )
        assert False, "AppError bekleniyordu."
    except AppError as exc:
        assert exc.error_code == "invalid_project_update_fields"
        assert exc.details == {"fields": ["created_at"]}


def test_update_task_ignores_unsupported_repository_fields(db_connection):
    task = create_task({"connection": db_connection, "title": "Repo task", "priority": "medium"})

    result = update_task(
        {
            "connection": db_connection,
            "task_id": task["id"],
            "changes": {"created_at": "2026-03-10T12:00:00Z"},
        }
    )

    assert result is None
    current_task = get_task_by_id({"connection": db_connection, "task_id": task["id"]})
    assert current_task is not None
    assert current_task["title"] == "Repo task"


def test_update_project_ignores_unsupported_repository_fields(db_connection):
    project = create_project({"connection": db_connection, "name": "Repo project"})

    result = update_project(
        {
            "connection": db_connection,
            "project_id": project["id"],
            "changes": {"created_at": "2026-03-10T12:00:00Z"},
        }
    )

    assert result is None
    current_project = get_project_by_id({"connection": db_connection, "project_id": project["id"]})
    assert current_project is not None
    assert current_project["name"] == "Repo project"
