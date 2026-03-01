from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from app.db.connection import create_connection


def run_migrations() -> None:
    connection = create_connection()
    try:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                version TEXT PRIMARY KEY,
                applied_at TEXT NOT NULL
            );
            """
        )
        migration_dir = Path(__file__).resolve().parent / "migrations"
        for migration_path in sorted(migration_dir.glob("*.sql")):
            version = migration_path.name
            if is_version_applied({"connection": connection, "version": version}):
                continue
            apply_migration({"connection": connection, "migration_path": migration_path, "version": version})
    finally:
        connection.close()


def is_version_applied(params: dict[str, object]) -> bool:
    connection = params["connection"]
    version = params["version"]
    if not isinstance(connection, sqlite3.Connection):
        return False
    if not isinstance(version, str):
        return False
    row = connection.execute("SELECT version FROM schema_migrations WHERE version = ?", (version,)).fetchone()
    return row is not None


def apply_migration(params: dict[str, object]) -> None:
    connection = params["connection"]
    migration_path = params["migration_path"]
    version = params["version"]
    if not isinstance(connection, sqlite3.Connection):
        return
    if not isinstance(migration_path, Path):
        return
    if not isinstance(version, str):
        return
    sql_script = migration_path.read_text(encoding="utf-8")
    connection.executescript(sql_script)
    connection.execute(
        "INSERT INTO schema_migrations(version, applied_at) VALUES (?, ?)",
        (version, datetime.now(timezone.utc).isoformat()),
    )
    connection.commit()
