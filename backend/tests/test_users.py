def test_create_user(client):
    resp = client.post("/users", json={"username": "alice", "email": "alice@example.com"})
    assert resp.status_code == 201
    body = resp.json()
    assert body["id"] == 1
    assert body["username"] == "alice"
    assert body["email"] == "alice@example.com"


def test_create_user_duplicate_username_conflict(client):
    client.post("/users", json={"username": "alice", "email": "a@example.com"})
    resp = client.post("/users", json={"username": "alice", "email": "b@example.com"})
    assert resp.status_code == 409
    assert resp.json()["detail"]["code"] == "conflict"


def test_create_user_duplicate_email_conflict(client):
    client.post("/users", json={"username": "alice", "email": "a@example.com"})
    resp = client.post("/users", json={"username": "bob", "email": "a@example.com"})
    assert resp.status_code == 409


def test_list_users(client):
    client.post("/users", json={"username": "alice", "email": "a@example.com"})
    client.post("/users", json={"username": "bob", "email": "b@example.com"})
    resp = client.get("/users")
    assert resp.status_code == 200
    usernames = [u["username"] for u in resp.json()]
    assert usernames == ["alice", "bob"]


def test_get_user(client):
    created = client.post("/users", json={"username": "alice", "email": "a@example.com"})
    user_id = created.json()["id"]
    resp = client.get(f"/users/{user_id}")
    assert resp.status_code == 200
    assert resp.json()["username"] == "alice"


def test_get_user_not_found(client):
    resp = client.get("/users/999")
    assert resp.status_code == 404
    detail = resp.json()["detail"]
    assert detail["code"] == "not_found"
    assert detail["message"] == "User not found"


def test_update_user_partial(client):
    created = client.post("/users", json={"username": "alice", "email": "a@example.com"})
    user_id = created.json()["id"]
    resp = client.put(f"/users/{user_id}", json={"username": "alicia"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["username"] == "alicia"
    assert body["email"] == "a@example.com"


def test_update_user_conflict_on_taken_username(client):
    client.post("/users", json={"username": "alice", "email": "a@example.com"})
    created = client.post("/users", json={"username": "bob", "email": "b@example.com"})
    user_id = created.json()["id"]
    resp = client.put(f"/users/{user_id}", json={"username": "alice"})
    assert resp.status_code == 409


def test_update_user_not_found(client):
    resp = client.put("/users/999", json={"username": "x"})
    assert resp.status_code == 404


def test_delete_user(client):
    created = client.post("/users", json={"username": "alice", "email": "a@example.com"})
    user_id = created.json()["id"]
    assert client.delete(f"/users/{user_id}").status_code == 204
    assert client.get(f"/users/{user_id}").status_code == 404


def test_delete_user_not_found(client):
    resp = client.delete("/users/999")
    assert resp.status_code == 404
