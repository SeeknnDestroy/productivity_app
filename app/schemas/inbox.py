from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class InboxItemCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    note: str | None = Field(default=None, max_length=2000)


class InboxItem(BaseModel):
    id: int
    title: str
    note: str | None
    captured_at: str
    is_clarified: bool
    clarified_type: str | None


class ClarifyPayload(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    project_id: int | None = None
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: date | None = None
    target_date: date | None = None
    area_id: int | None = None
    kind: str | None = Field(default="note", max_length=120)
    link_or_path: str | None = Field(default=None, max_length=500)
    tags: list[str] = Field(default_factory=list)


class InboxClarifyRequest(BaseModel):
    target_type: Literal["task", "project", "resource"]
    payload: ClarifyPayload = Field(default_factory=ClarifyPayload)


class ClarifyResult(BaseModel):
    inbox_item_id: int
    created_type: str
    created_id: int
