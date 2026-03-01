from fastapi import APIRouter

from app.api.routes import pages

api_router = APIRouter()
api_router.include_router(pages.router)
