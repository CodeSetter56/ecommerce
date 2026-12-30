"""User feature tests: GET /users (admin) and GET /users/me."""


async def test_list_users_as_admin(client, make_user, login):
    buyer = await make_user("buyer@example.com", role="buyer")
    await make_user("admin@example.com", role="admin")
    await login("admin@example.com")

    resp = await client.get("/users")
    assert resp.status_code == 200
    body = resp.json()
    emails = [u["email"] for u in body["items"]]
    assert "admin@example.com" in emails
    assert buyer["email"] in emails
    assert body["total"] == 2


async def test_list_users_bad_page_params(client, make_user, login):
    await make_user("admin@example.com", role="admin")
    await login("admin@example.com")

    resp = await client.get("/users", params={"limit": 101})
    assert resp.status_code == 422
    assert resp.json()["code"] == "validation_error"


async def test_list_users_unauthenticated(client):
    resp = await client.get("/users")
    assert resp.status_code == 401


async def test_list_users_forbidden_for_buyer(client, make_user, login):
    await make_user("buyer@example.com", role="buyer")
    await login("buyer@example.com")

    resp = await client.get("/users")
    assert resp.status_code == 403


async def test_me_unauthenticated(client):
    resp = await client.get("/users/me")
    assert resp.status_code == 401


async def test_me_returns_current_user(client, make_user):
    user = await make_user("me@example.com", role="buyer")
    login = await client.post("/auth/login", json={"email": "me@example.com", "password": "password123"})
    assert login.status_code == 200

    resp = await client.get("/users/me")
    assert resp.status_code == 200
    body = resp.json()
    assert body["id"] == str(user["id"])
    assert body["username"] == user["username"]
    assert body["email"] == "me@example.com"
    assert body["role"] == "buyer"
