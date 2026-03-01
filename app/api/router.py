from fastapi import APIRouter

from app.api.routes import inbox, pages

api_router = APIRouter()
api_router.include_router(pages.router)

v1_router = APIRouter(prefix="/api/v1")
v1_router.include_router(inbox.router)

api_router.include_router(v1_router)
