from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends

from app.db.connection import get_db
from app.schemas.habits import (
    Habit,
    HabitCheckin,
    HabitCheckinCreate,
    HabitCreate,
    HabitSummary,
)
from app.services.habit_service import create_checkin_item, create_habit_item, get_habit_items, get_habit_summary

router = APIRouter(prefix="/habits", tags=["habits"])


@router.get("", response_model=list[Habit])
async def list_habits_endpoint(connection: sqlite3.Connection = Depends(get_db)) -> list[Habit]:
    items = get_habit_items({"connection": connection})
    return [Habit(**item) for item in items]


@router.post("", response_model=Habit)
async def create_habit_endpoint(payload: HabitCreate, connection: sqlite3.Connection = Depends(get_db)) -> Habit:
    habit_item = create_habit_item(
        {
            "connection": connection,
            "name": payload.name,
            "frequency": payload.frequency,
        }
    )
    return Habit(**habit_item)


@router.post("/{habit_id}/checkins", response_model=HabitCheckin)
async def create_habit_checkin_endpoint(
    habit_id: int,
    payload: HabitCheckinCreate,
    connection: sqlite3.Connection = Depends(get_db),
) -> HabitCheckin:
    checkin_item = create_checkin_item(
        {
            "connection": connection,
            "habit_id": habit_id,
            "checkin_date": payload.checkin_date.isoformat() if payload.checkin_date else None,
        }
    )
    return HabitCheckin(**checkin_item)


@router.get("/summary", response_model=HabitSummary)
async def list_habit_summary_endpoint(connection: sqlite3.Connection = Depends(get_db)) -> HabitSummary:
    summary = get_habit_summary({"connection": connection})
    return HabitSummary(**summary)
