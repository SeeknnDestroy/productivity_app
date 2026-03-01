from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Any


def get_today_iso(params: dict[str, Any] | None = None) -> str:
    return date.today().isoformat()


def get_week_key_from_date(params: dict[str, Any]) -> str:
    selected_date = params["selected_date"]
    if not isinstance(selected_date, date):
        selected_date = date.today()
    iso_year, iso_week, _ = selected_date.isocalendar()
    return f"{iso_year}-{iso_week:02d}"


def get_week_bounds_from_key(params: dict[str, Any]) -> tuple[date, date]:
    week_key = params["week_key"]
    if not isinstance(week_key, str):
        week_key = get_week_key_from_date({"selected_date": date.today()})
    iso_year_text, iso_week_text = week_key.split("-")
    iso_year = int(iso_year_text)
    iso_week = int(iso_week_text)
    start_date = date.fromisocalendar(iso_year, iso_week, 1)
    end_date = start_date + timedelta(days=6)
    return start_date, end_date


def parse_iso_date(params: dict[str, Any]) -> date | None:
    iso_value = params.get("iso_value")
    if not isinstance(iso_value, str):
        return None
    try:
        return datetime.fromisoformat(iso_value.replace("Z", "+00:00")).date()
    except ValueError:
        try:
            return date.fromisoformat(iso_value)
        except ValueError:
            return None
