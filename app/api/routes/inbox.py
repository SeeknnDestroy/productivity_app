from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends

from app.db.connection import get_db
from app.schemas.inbox import ClarifyResult, InboxClarifyRequest, InboxItem, InboxItemCreate
from app.services.inbox_service import capture_inbox_item, clarify_inbox_item, get_inbox_items

router = APIRouter(prefix="/inbox", tags=["inbox"])


@router.post("/items", response_model=InboxItem)
async def create_inbox_item(payload: InboxItemCreate, connection: sqlite3.Connection = Depends(get_db)) -> InboxItem:
    created_item = capture_inbox_item(
        {"connection": connection, "title": payload.title, "note": payload.note}
    )
    return InboxItem(**created_item)


@router.get("/items", response_model=list[InboxItem])
async def list_inbox_items_endpoint(connection: sqlite3.Connection = Depends(get_db)) -> list[InboxItem]:
    items = get_inbox_items({"connection": connection})
    return [InboxItem(**item) for item in items]


@router.patch("/items/{inbox_item_id}/clarify", response_model=ClarifyResult)
async def clarify_inbox_item_endpoint(
    inbox_item_id: int,
    payload: InboxClarifyRequest,
    connection: sqlite3.Connection = Depends(get_db),
) -> ClarifyResult:
    result = clarify_inbox_item(
        {
            "connection": connection,
            "inbox_item_id": inbox_item_id,
            "target_type": payload.target_type,
            "payload": payload.payload.model_dump(),
        }
    )
    return ClarifyResult(**result)
