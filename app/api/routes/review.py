from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Query

from app.db.connection import get_db
from app.schemas.review import WeeklyReviewSummary
from app.services.review_service import build_weekly_review

router = APIRouter(prefix="/review", tags=["review"])


@router.get("/weekly", response_model=WeeklyReviewSummary)
async def get_weekly_review_endpoint(
    week: str | None = Query(default=None),
    connection: sqlite3.Connection = Depends(get_db),
) -> WeeklyReviewSummary:
    review_summary = build_weekly_review({"connection": connection, "week_key": week})
    return WeeklyReviewSummary(**review_summary)
