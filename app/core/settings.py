from __future__ import annotations

import os

from fastapi import status

from app.core.errors import AppError

TRUTHY_VALUES = {"1", "true", "yes", "on"}


def system_mutations_enabled() -> bool:
    return os.getenv("PRODUCTIVITY_ENABLE_SYSTEM_MUTATIONS", "").strip().lower() in TRUTHY_VALUES


def ensure_system_mutations_enabled() -> None:
    if system_mutations_enabled():
        return

    raise AppError(
        error_code="system_mutations_disabled",
        message="Sistem mutasyonlari bu ortamda kapali.",
        status_code=status.HTTP_403_FORBIDDEN,
    )
