from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    project_id: int | None = None
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: date | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    project_id: int | None = None
    priority: Literal["low", "medium", "high"] | None = None
    status: Literal["todo", "doing", "done", "archived"] | None = None
    due_date: date | None = None


class TaskTimeboxCreate(BaseModel):
    scheduled_start: datetime
    estimated_minutes: int = Field(ge=5, le=600)


class Task(BaseModel):
    id: int
    project_id: int | None
    title: str
    priority: str
    status: str
    due_date: str | None
    estimated_minutes: int | None
    scheduled_start: str | None
    created_at: str
