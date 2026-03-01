from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class AreaCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=1000)


class Area(BaseModel):
    id: int
    name: str
    description: str | None
    created_at: str


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=240)
    area_id: int | None = None
    target_date: date | None = None


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=240)
    area_id: int | None = None
    status: Literal["active", "paused", "completed", "archived"] | None = None
    target_date: date | None = None


class Project(BaseModel):
    id: int
    name: str
    area_id: int | None
    status: str
    target_date: str | None
    created_at: str


class ResourceCreate(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    kind: str | None = Field(default="note", max_length=120)
    link_or_path: str | None = Field(default=None, max_length=500)
    tags: list[str] = Field(default_factory=list)


class Resource(BaseModel):
    id: int
    title: str
    kind: str | None
    link_or_path: str | None
    tags: list[str]
    created_at: str


class ArchiveRequest(BaseModel):
    item_type: Literal["project", "task", "resource"]
