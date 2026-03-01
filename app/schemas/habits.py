from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=180)
    frequency: Literal["daily", "weekly"] = "daily"


class Habit(BaseModel):
    id: int
    name: str
    frequency: str
    is_active: bool
    created_at: str


class HabitCheckinCreate(BaseModel):
    checkin_date: date | None = None


class HabitCheckin(BaseModel):
    id: int
    habit_id: int
    checkin_date: str
    created_at: str


class HabitSummaryItem(BaseModel):
    habit_id: int
    name: str
    frequency: str
    is_active: bool
    current_streak: int
    longest_streak: int
    weekly_completion_rate: float


class HabitSummary(BaseModel):
    generated_at: str
    items: list[HabitSummaryItem]
