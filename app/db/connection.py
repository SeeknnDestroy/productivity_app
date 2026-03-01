from __future__ import annotations

import os
import sqlite3
from collections.abc import Generator
from pathlib import Path


def get_database_path() -> Path:
    db_path = os.getenv("PRODUCTIVITY_DB_PATH", "data/app.db")
    return Path(db_path)


def create_connection() -> sqlite3.Connection:
    db_path = get_database_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(db_path, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON;")
    return connection


def get_db() -> Generator[sqlite3.Connection, None, None]:
    connection = create_connection()
    try:
        yield connection
    finally:
        connection.close()
