from __future__ import annotations

from pydantic import BaseModel


class DashboardCard(BaseModel):
    key: str
    label: str
    value: int


class TrendPoint(BaseModel):
    date: str
    count: int


class StatusCount(BaseModel):
    status: str
    count: int


class DashboardOverview(BaseModel):
    cards: list[DashboardCard]
    weekly_trend: list[TrendPoint]
    task_status_breakdown: list[StatusCount]
