from __future__ import annotations

import sqlite3
from typing import Literal

from fastapi import APIRouter, Depends, Query

from app.db.connection import get_db
from app.schemas.tasks import Task, TaskCreate, TaskTimeboxCreate, TaskUpdate
from app.services.task_service import create_task_item, create_task_timebox, get_task_items, patch_task_item

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[Task])
async def list_tasks_endpoint(
    status: Literal["todo", "doing", "done", "archived"] | None = Query(default=None),
    priority: Literal["low", "medium", "high"] | None = Query(default=None),
    project_id: int | None = Query(default=None),
    connection: sqlite3.Connection = Depends(get_db),
) -> list[Task]:
    items = get_task_items(
        {
            "connection": connection,
            "status": status,
            "priority": priority,
            "project_id": project_id,
        }
    )
    return [Task(**item) for item in items]


@router.post("", response_model=Task)
async def create_task_endpoint(payload: TaskCreate, connection: sqlite3.Connection = Depends(get_db)) -> Task:
    item = create_task_item(
        {
            "connection": connection,
            "title": payload.title,
            "project_id": payload.project_id,
            "priority": payload.priority,
            "due_date": payload.due_date.isoformat() if payload.due_date else None,
        }
    )
    return Task(**item)


@router.patch("/{task_id}", response_model=Task)
async def patch_task_endpoint(
    task_id: int,
    payload: TaskUpdate,
    connection: sqlite3.Connection = Depends(get_db),
) -> Task:
    item = patch_task_item(
        {
            "connection": connection,
            "task_id": task_id,
            "payload": {
                "title": payload.title,
                "project_id": payload.project_id,
                "priority": payload.priority,
                "status": payload.status,
                "due_date": payload.due_date.isoformat() if payload.due_date else None,
            },
        }
    )
    return Task(**item)


@router.post("/{task_id}/timebox", response_model=Task)
async def create_timebox_endpoint(
    task_id: int,
    payload: TaskTimeboxCreate,
    connection: sqlite3.Connection = Depends(get_db),
) -> Task:
    item = create_task_timebox(
        {
            "connection": connection,
            "task_id": task_id,
            "scheduled_start": payload.scheduled_start.isoformat(),
            "estimated_minutes": payload.estimated_minutes,
        }
    )
    return Task(**item)
