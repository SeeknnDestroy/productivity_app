from __future__ import annotations


def test_inbox_create_list_and_clarify(client):
    create_response = client.post(
        "/api/v1/inbox/items",
        json={"title": "Deneme", "note": "not"},
    )
    assert create_response.status_code == 200

    list_response = client.get("/api/v1/inbox/items")
    assert list_response.status_code == 200
    list_payload = list_response.json()
    assert len(list_payload) == 1

    inbox_id = list_payload[0]["id"]
    clarify_response = client.patch(
        f"/api/v1/inbox/items/{inbox_id}/clarify",
        json={"target_type": "task", "payload": {"priority": "high"}},
    )
    assert clarify_response.status_code == 200

    conflict_response = client.patch(
        f"/api/v1/inbox/items/{inbox_id}/clarify",
        json={"target_type": "task", "payload": {}},
    )
    assert conflict_response.status_code == 409
