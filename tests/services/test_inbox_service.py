from __future__ import annotations

from app.services.inbox_service import capture_inbox_item, clarify_inbox_item, get_inbox_items


def test_clarify_inbox_item_creates_task_and_marks_item(db_connection):
    captured = capture_inbox_item(
        {"connection": db_connection, "title": "API test task", "note": "from service test"}
    )

    clarify_result = clarify_inbox_item(
        {
            "connection": db_connection,
            "inbox_item_id": captured["id"],
            "target_type": "task",
            "payload": {"priority": "high"},
        }
    )

    tasks = db_connection.execute("SELECT * FROM tasks").fetchall()
    inbox_items = get_inbox_items({"connection": db_connection})

    assert clarify_result["created_type"] == "task"
    assert len(tasks) == 1
    assert tasks[0]["title"] == "API test task"
    assert tasks[0]["priority"] == "high"
    assert inbox_items[0]["is_clarified"] is True
