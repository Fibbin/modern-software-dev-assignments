import pytest


def test_create_list_and_patch_notes(client):
    payload = {"title": "Test", "content": "Hello world"}
    r = client.post("/notes/", json=payload)
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["title"] == "Test"
    assert "created_at" in data and "updated_at" in data

    r = client.get("/notes/")
    assert r.status_code == 200
    items = r.json()
    assert len(items) >= 1

    r = client.get("/notes/", params={"q": "Hello", "limit": 10, "sort": "-created_at"})
    assert r.status_code == 200
    items = r.json()
    assert len(items) >= 1

    note_id = data["id"]
    r = client.patch(f"/notes/{note_id}", json={"title": "Updated"})
    assert r.status_code == 200
    patched = r.json()
    assert patched["title"] == "Updated"




def _create(client, title="T", content="C"):
    r = client.post("/notes/", json={"title": title, "content": content})
    assert r.status_code == 201, r.text
    return r.json()


def test_delete_note_returns_204_and_removes_it(client):
    note = _create(client)
    r = client.delete(f"/notes/{note['id']}")
    assert r.status_code == 204
    assert r.content == b""

    assert client.get(f"/notes/{note['id']}").status_code == 404
    assert all(n["id"] != note["id"] for n in client.get("/notes/").json())


def test_delete_missing_note_returns_404(client):
    r = client.delete("/notes/999999")
    assert r.status_code == 404
    assert r.json()["detail"] == "Note not found"


def test_delete_twice_returns_404_second_time(client):
    note = _create(client)
    assert client.delete(f"/notes/{note['id']}").status_code == 204
    assert client.delete(f"/notes/{note['id']}").status_code == 404


@pytest.mark.parametrize(
    "payload",
    [
        {"title": "", "content": "ok"},
        {"title": "   ", "content": "ok"},
        {"title": "ok", "content": ""},
        {"title": "ok", "content": " \t\n "},
        {"title": "  ", "content": "  "},
    ],
)
def test_create_rejects_blank_fields(client, payload):
    r = client.post("/notes/", json=payload)
    assert r.status_code == 422
    assert client.get("/notes/").json() == []


def test_create_strips_whitespace(client):
    note = _create(client, title="  Hello  ", content="\n world \t")
    assert note["title"] == "Hello"
    assert note["content"] == "world"


@pytest.mark.parametrize(
    "payload",
    [
        {"title": ""},
        {"title": "   "},
        {"content": ""},
        {"content": "  \n"},
        {"title": "ok", "content": "   "},
    ],
)
def test_patch_rejects_blank_fields(client, payload):
    note = _create(client, title="Orig", content="Body")
    r = client.patch(f"/notes/{note['id']}", json=payload)
    assert r.status_code == 422

    unchanged = client.get(f"/notes/{note['id']}").json()
    assert unchanged["title"] == "Orig"
    assert unchanged["content"] == "Body"


def test_patch_strips_whitespace_and_allows_partial(client):
    note = _create(client, title="Orig", content="Body")
    r = client.patch(f"/notes/{note['id']}", json={"content": "  New body  "})
    assert r.status_code == 200
    data = r.json()
    assert data["title"] == "Orig"
    assert data["content"] == "New body"
