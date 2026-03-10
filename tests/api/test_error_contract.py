from __future__ import annotations

from fastapi.testclient import TestClient


def test_internal_errors_do_not_leak_exception_text(tmp_path, monkeypatch):
    db_path = tmp_path / "test_error_contract.db"
    monkeypatch.setenv("PRODUCTIVITY_DB_PATH", str(db_path))

    from app.api.routes import dashboard
    from app.main import create_app

    def raise_runtime_error(_params):
        raise RuntimeError("sensitive-db-string")

    monkeypatch.setattr(dashboard, "build_dashboard_overview", raise_runtime_error)

    with TestClient(create_app(), raise_server_exceptions=False) as client:
        response = client.get("/api/v1/dashboard/overview")

    assert response.status_code == 500
    assert response.json() == {
        "error_code": "internal_error",
        "message": "Beklenmeyen bir hata olustu.",
        "details": {},
    }
