from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends

from app.db.connection import get_db
from app.schemas.dashboard import DashboardOverview
from app.services.dashboard_service import build_dashboard_overview

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/overview", response_model=DashboardOverview)
async def get_dashboard_overview_endpoint(
    connection: sqlite3.Connection = Depends(get_db),
) -> DashboardOverview:
    overview = build_dashboard_overview({"connection": connection})
    return DashboardOverview(**overview)
