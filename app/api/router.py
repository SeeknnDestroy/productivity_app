from fastapi import APIRouter

from app.api.routes import dashboard, habits, inbox, pages, para, review, system, tasks

api_router = APIRouter()
api_router.include_router(pages.router)

v1_router = APIRouter(prefix="/api/v1")
v1_router.include_router(inbox.router)
v1_router.include_router(para.router)
v1_router.include_router(tasks.router)
v1_router.include_router(review.router)
v1_router.include_router(dashboard.router)
v1_router.include_router(habits.router)
v1_router.include_router(system.router)

api_router.include_router(v1_router)
