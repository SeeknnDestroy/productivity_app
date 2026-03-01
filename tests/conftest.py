from __future__ import annotations

from collections.abc import Generator
import os
import sqlite3

import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def db_connection(tmp_path: pytest.TempPathFactory, monkeypatch: pytest.MonkeyPatch) -> Generator[sqlite3.Connection, None, None]:
    db_path = tmp_path / "test.db"
    monkeypatch.setenv("PRODUCTIVITY_DB_PATH", str(db_path))

    from app.db.connection import create_connection
    from app.db.migrate import run_migrations

    run_migrations()
    connection = create_connection()
    try:
        yield connection
    finally:
        connection.close()


@pytest.fixture
def client(tmp_path: pytest.TempPathFactory, monkeypatch: pytest.MonkeyPatch) -> Generator[TestClient, None, None]:
    db_path = tmp_path / "test_api.db"
    monkeypatch.setenv("PRODUCTIVITY_DB_PATH", str(db_path))

    from app.main import create_app

    app = create_app()
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def set_cwd(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.chdir(os.getcwd())
