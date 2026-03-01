from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends

from app.db.connection import get_db
from app.schemas.system import SeedRequest, SystemResult
from app.services.system_service import reset_data, seed_data

router = APIRouter(prefix="/system", tags=["system"])


@router.post("/seed", response_model=SystemResult)
async def seed_system_endpoint(
    payload: SeedRequest,
    connection: sqlite3.Connection = Depends(get_db),
) -> SystemResult:
    result = seed_data({"connection": connection, "mode": payload.mode})
    return SystemResult(**result)


@router.post("/reset", response_model=SystemResult)
async def reset_system_endpoint(connection: sqlite3.Connection = Depends(get_db)) -> SystemResult:
    reset_data({"connection": connection})
    return SystemResult(mode="empty", message="Sistem verisi sifirlandi.")
