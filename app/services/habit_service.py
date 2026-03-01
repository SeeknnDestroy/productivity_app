from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from sqlite3 import IntegrityError
from typing import Any

from fastapi import status
import sqlite3

from app.core.errors import AppError
from app.repositories.habit_repository import (
    create_habit,
    create_habit_checkin,
    get_habit_by_id,
    list_habit_checkins,
    list_habits,
)


def create_habit_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    name = params["name"]
    frequency = params.get("frequency") or "daily"

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")
    if not isinstance(name, str) or not name.strip():
        raise AppError(error_code="invalid_habit_name", message="Aliskanlik adi bos olamaz.")

    try:
        habit_item = create_habit({"connection": connection, "name": name.strip(), "frequency": frequency})
    except IntegrityError as exc:
        raise AppError(
            error_code="habit_name_conflict",
            message="Bu isimde bir aliskanlik zaten var.",
            status_code=status.HTTP_409_CONFLICT,
            details={"reason": str(exc)},
        ) from exc

    return normalize_habit({"habit": habit_item})


def get_habit_items(params: dict[str, Any]) -> list[dict[str, Any]]:
    connection = params["connection"]
    include_inactive = bool(params.get("include_inactive", False))

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    rows = list_habits({"connection": connection, "include_inactive": include_inactive})
    return [normalize_habit({"habit": row}) for row in rows]


def create_checkin_item(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    habit_id = params["habit_id"]
    checkin_date = params.get("checkin_date") or date.today().isoformat()

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    existing_habit = get_habit_by_id({"connection": connection, "habit_id": habit_id})
    if existing_habit is None:
        raise AppError(
            error_code="habit_not_found",
            message="Aliskanlik bulunamadi.",
            status_code=status.HTTP_404_NOT_FOUND,
        )

    try:
        checkin_item = create_habit_checkin(
            {"connection": connection, "habit_id": habit_id, "checkin_date": checkin_date}
        )
    except IntegrityError as exc:
        raise AppError(
            error_code="habit_checkin_conflict",
            message="Bu gun icin check-in zaten mevcut.",
            status_code=status.HTTP_409_CONFLICT,
            details={"reason": str(exc)},
        ) from exc

    return checkin_item


def get_habit_summary(params: dict[str, Any]) -> dict[str, Any]:
    connection = params["connection"]
    today = params.get("today") or date.today().isoformat()

    if not isinstance(connection, sqlite3.Connection):
        raise AppError(error_code="invalid_connection", message="Veritabani baglantisi gecersiz.")

    habits = list_habits({"connection": connection, "include_inactive": False})
    summary_items: list[dict[str, Any]] = []

    for habit in habits:
        streaks = calculate_streaks(
            {
                "checkins": list_habit_checkins({"connection": connection, "habit_id": habit["id"]}),
                "today": today,
            }
        )
        weekly_completion_rate = calculate_weekly_completion_rate(
            {
                "checkins": list_habit_checkins({"connection": connection, "habit_id": habit["id"]}),
                "today": today,
                "frequency": habit["frequency"],
            }
        )

        summary_items.append(
            {
                "habit_id": habit["id"],
                "name": habit["name"],
                "frequency": habit["frequency"],
                "is_active": bool(habit["is_active"]),
                "current_streak": streaks["current_streak"],
                "longest_streak": streaks["longest_streak"],
                "weekly_completion_rate": weekly_completion_rate,
            }
        )

    return {"generated_at": datetime.now(timezone.utc).isoformat(), "items": summary_items}


def calculate_streaks(params: dict[str, Any]) -> dict[str, int]:
    checkins = params.get("checkins") or []
    today_text = params.get("today") or date.today().isoformat()
    today = date.fromisoformat(today_text)

    checkin_dates = sorted({date.fromisoformat(checkin["checkin_date"]) for checkin in checkins})
    if not checkin_dates:
        return {"current_streak": 0, "longest_streak": 0}

    longest_streak = 1
    rolling_streak = 1
    for index in range(1, len(checkin_dates)):
        day_delta = (checkin_dates[index] - checkin_dates[index - 1]).days
        if day_delta == 1:
            rolling_streak += 1
        else:
            rolling_streak = 1
        if rolling_streak > longest_streak:
            longest_streak = rolling_streak

    checkin_set = set(checkin_dates)
    current_streak = 0
    cursor_date = today
    while cursor_date in checkin_set:
        current_streak += 1
        cursor_date -= timedelta(days=1)

    return {"current_streak": current_streak, "longest_streak": longest_streak}


def calculate_weekly_completion_rate(params: dict[str, Any]) -> float:
    checkins = params.get("checkins") or []
    today_text = params.get("today") or date.today().isoformat()
    frequency = params.get("frequency") or "daily"
    today = date.fromisoformat(today_text)
    start_week = today - timedelta(days=today.weekday())

    week_set = {
        (start_week + timedelta(days=offset)).isoformat()
        for offset in range(7)
    }
    done_days = {checkin["checkin_date"] for checkin in checkins if checkin["checkin_date"] in week_set}

    if frequency == "weekly":
        return 100.0 if done_days else 0.0

    return round((len(done_days) / 7) * 100, 2)


def normalize_habit(params: dict[str, Any]) -> dict[str, Any]:
    habit = params["habit"]
    return {
        "id": int(habit["id"]),
        "name": habit["name"],
        "frequency": habit["frequency"],
        "is_active": bool(habit["is_active"]),
        "created_at": habit["created_at"],
    }
