from fastapi import APIRouter

from app.api.routes import inbox, pages, para, tasks

api_router = APIRouter()
api_router.include_router(pages.router)

v1_router = APIRouter(prefix="/api/v1")
v1_router.include_router(inbox.router)
v1_router.include_router(para.router)
v1_router.include_router(tasks.router)

api_router.include_router(v1_router)
