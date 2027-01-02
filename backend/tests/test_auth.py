"""Auth endpoint tests: register/login cookies, refresh rotation, reuse detection, logout."""

import pytest


async def test_register_sets_cookies_and_returns_user(client):
    resp = await client.post(
        "/auth/register", json={"username": "newuser", "email": "new@example.com", "password": "Str0ng!Pass"}
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["message"] == "Account created"
    data = body["data"]
    assert data["username"] == "newuser"
    assert data["email"] == "new@example.com"
    assert data["role"] == "buyer"
    assert "access_token" in resp.cookies
    assert "refresh_token" in resp.cookies


async def test_register_duplicate_email_conflict(client, make_user):
    await make_user("dup@example.com")
    resp = await client.post(
        "/auth/register", json={"username": "duptest", "email": "dup@example.com", "password": "Str0ng!Pass"}
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "conflict"


async def test_register_duplicate_username_conflict(client, make_user):
    await make_user("alice@example.com")  # default username: "alice"
    resp = await client.post(
        "/auth/register", json={"username": "alice", "email": "other@example.com", "password": "Str0ng!Pass"}
    )
    assert resp.status_code == 409
    assert resp.json()["code"] == "conflict"


async def test_register_validation_error(client):
    resp = await client.post(
        "/auth/register", json={"username": "validname", "email": "a@", "password": "short"}
    )
    assert resp.status_code == 422
    detail = resp.json()["detail"]
    # Clean single line from the first validation error (email is declared first).
    assert "\n" not in detail
    assert detail.startswith("body.email")


async def test_register_malformed_email_rejected(client):
    resp = await client.post(
        "/auth/register", json={"username": "validname", "email": "not-an-email", "password": "Str0ng!Pass"}
    )
    assert resp.status_code == 422


@pytest.mark.parametrize("bad_username", ["ab", "x" * 33])
async def test_register_bad_username_rejected(client, bad_username):
    resp = await client.post(
        "/auth/register", json={"username": bad_username, "email": "un@example.com", "password": "Str0ng!Pass"}
    )
    assert resp.status_code == 422


async def test_register_missing_username_rejected(client):
    resp = await client.post("/auth/register", json={"email": "nohandle@example.com", "password": "Str0ng!Pass"})
    assert resp.status_code == 422


@pytest.mark.parametrize("weak_password", ["alllowercase1!", "NoDigitsHere!", "NoSpecialChar123"])
async def test_register_weak_password_rejected(client, weak_password):
    resp = await client.post(
        "/auth/register", json={"username": "validname", "email": "weak@example.com", "password": weak_password}
    )
    assert resp.status_code == 422


async def test_login_sets_cookies(client, make_user):
    await make_user("login@example.com")
    resp = await client.post("/auth/login", json={"email": "login@example.com", "password": "password123"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["message"] == "Logged in"
    assert body["data"]["email"] == "login@example.com"
    assert "access_token" in resp.cookies
    assert "refresh_token" in resp.cookies


async def test_login_wrong_password_unauthorized(client, make_user):
    await make_user("badpw@example.com")
    resp = await client.post("/auth/login", json={"email": "badpw@example.com", "password": "wrongpass99"})
    assert resp.status_code == 401


async def test_login_unknown_email_unauthorized(client):
    resp = await client.post("/auth/login", json={"email": "ghost@example.com", "password": "whatever123"})
    assert resp.status_code == 401


async def test_refresh_without_cookie_unauthorized(fresh_client):
    async with fresh_client() as anon:
        resp = await anon.post("/auth/refresh")
        assert resp.status_code == 401


async def test_refresh_rotation_issues_new_pair_and_kills_old(client, make_user, fresh_client):
    await make_user("rot@example.com")
    login_r = await client.post("/auth/login", json={"email": "rot@example.com", "password": "password123"})
    assert login_r.status_code == 200
    old_refresh = login_r.cookies.get("refresh_token")

    resp = await client.post("/auth/refresh")
    assert resp.status_code == 200
    assert resp.json()["message"] == "Session refreshed"
    new_refresh = resp.cookies.get("refresh_token")
    assert new_refresh and new_refresh != old_refresh

    # Replaying the rotated-out token: 401, and it revokes ALL of the user's sessions.
    async with fresh_client() as replay:
        replay_resp = await replay.post("/auth/refresh", cookies={"refresh_token": old_refresh})
        assert replay_resp.status_code == 401

    # Even the newest refresh token is now dead (theft detection wiped all rows).
    async with fresh_client() as after:
        after_resp = await after.post("/auth/refresh", cookies={"refresh_token": new_refresh})
        assert after_resp.status_code == 401


async def test_logout_revokes_session_and_clears_cookies(client, make_user, fresh_client):
    await make_user("out@example.com")
    login_r = await client.post("/auth/login", json={"email": "out@example.com", "password": "password123"})
    old_refresh = login_r.cookies.get("refresh_token")

    resp = await client.post("/auth/logout")
    assert resp.status_code == 200
    body = resp.json()
    assert body["data"] is None
    assert body["message"] == "Signed out"

    # Access cookie cleared: authenticated calls now fail.
    me_resp = await client.get("/users/me")
    assert me_resp.status_code == 401

    # Refresh session revoked server-side.
    async with fresh_client() as anon:
        anon_resp = await anon.post("/auth/refresh", cookies={"refresh_token": old_refresh})
        assert anon_resp.status_code == 401
