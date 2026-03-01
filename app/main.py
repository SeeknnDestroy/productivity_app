from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.api.router import api_router
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging
from app.db.migrate import run_migrations


@asynccontextmanager
async def app_lifespan(_: FastAPI):
    run_migrations()
    yield


def create_app() -> FastAPI:
    configure_logging()
    app = FastAPI(title="Productivity App", version="1.0.0", lifespan=app_lifespan)

    static_dir = Path(__file__).resolve().parents[1] / "web" / "static"
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

    app.include_router(api_router)
    register_exception_handlers(app)
    return app


app = create_app()
