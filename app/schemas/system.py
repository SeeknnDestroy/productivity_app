from __future__ import annotations

from typing import Literal

from pydantic import BaseModel


class SeedRequest(BaseModel):
    mode: Literal["demo", "empty"] = "demo"


class SystemResult(BaseModel):
    mode: str
    message: str
