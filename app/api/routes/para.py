from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Query

from app.db.connection import get_db
from app.schemas.para import ArchiveRequest, Area, AreaCreate, Project, ProjectCreate, ProjectUpdate, Resource, ResourceCreate
from app.services.para_service import (
    archive_item,
    create_area_item,
    create_project_item,
    create_resource_item,
    get_area_items,
    get_project_items,
    patch_project_item,
)

router = APIRouter(tags=["para"])


@router.get("/areas", response_model=list[Area])
async def list_areas_endpoint(connection: sqlite3.Connection = Depends(get_db)) -> list[Area]:
    items = get_area_items({"connection": connection})
    return [Area(**item) for item in items]


@router.post("/areas", response_model=Area)
async def create_area_endpoint(payload: AreaCreate, connection: sqlite3.Connection = Depends(get_db)) -> Area:
    item = create_area_item(
        {
            "connection": connection,
            "name": payload.name,
            "description": payload.description,
        }
    )
    return Area(**item)


@router.get("/projects", response_model=list[Project])
async def list_projects_endpoint(
    include_archived: bool = Query(default=False),
    connection: sqlite3.Connection = Depends(get_db),
) -> list[Project]:
    items = get_project_items({"connection": connection, "include_archived": include_archived})
    return [Project(**item) for item in items]


@router.post("/projects", response_model=Project)
async def create_project_endpoint(payload: ProjectCreate, connection: sqlite3.Connection = Depends(get_db)) -> Project:
    item = create_project_item(
        {
            "connection": connection,
            "name": payload.name,
            "area_id": payload.area_id,
            "target_date": payload.target_date.isoformat() if payload.target_date else None,
        }
    )
    return Project(**item)


@router.patch("/projects/{project_id}", response_model=Project)
async def patch_project_endpoint(
    project_id: int,
    payload: ProjectUpdate,
    connection: sqlite3.Connection = Depends(get_db),
) -> Project:
    item = patch_project_item(
        {
            "connection": connection,
            "project_id": project_id,
            "payload": {
                "name": payload.name,
                "area_id": payload.area_id,
                "status": payload.status,
                "target_date": payload.target_date.isoformat() if payload.target_date else None,
            },
        }
    )
    return Project(**item)


@router.post("/resources", response_model=Resource)
async def create_resource_endpoint(payload: ResourceCreate, connection: sqlite3.Connection = Depends(get_db)) -> Resource:
    item = create_resource_item(
        {
            "connection": connection,
            "title": payload.title,
            "kind": payload.kind,
            "link_or_path": payload.link_or_path,
            "tags": payload.tags,
        }
    )
    return Resource(**item)


@router.post("/archive/items/{item_id}")
async def archive_item_endpoint(
    item_id: int,
    payload: ArchiveRequest,
    connection: sqlite3.Connection = Depends(get_db),
) -> dict[str, str | int]:
    item = archive_item(
        {
            "connection": connection,
            "item_type": payload.item_type,
            "source_id": item_id,
        }
    )
    return {
        "archive_id": item["id"],
        "item_type": item["item_type"],
        "source_id": item["source_id"],
    }
