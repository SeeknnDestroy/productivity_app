from __future__ import annotations

from app.services.habit_service import calculate_streaks, calculate_weekly_completion_rate


def test_streak_calculation_handles_consecutive_and_breaks():
    streaks = calculate_streaks(
        {
            "checkins": [
                {"checkin_date": "2026-02-26"},
                {"checkin_date": "2026-02-27"},
                {"checkin_date": "2026-03-01"},
            ],
            "today": "2026-03-01",
        }
    )

    assert streaks["current_streak"] == 1
    assert streaks["longest_streak"] == 2


def test_weekly_completion_rate_for_daily_habit():
    rate = calculate_weekly_completion_rate(
        {
            "checkins": [
                {"checkin_date": "2026-03-02"},
                {"checkin_date": "2026-03-03"},
                {"checkin_date": "2026-03-05"},
            ],
            "today": "2026-03-06",
            "frequency": "daily",
        }
    )

    assert rate == round((3 / 7) * 100, 2)
