from __future__ import annotations

from pydantic import BaseModel


class WeeklyReviewChecklistItem(BaseModel):
    label: str
    value: str


class WeeklyReviewSummary(BaseModel):
    week_key: str
    start_date: str
    end_date: str
    completion_rate: float
    overdue_count: int
    completed_count: int
    carry_over_count: int
    active_projects: int
    checklist: list[WeeklyReviewChecklistItem]
