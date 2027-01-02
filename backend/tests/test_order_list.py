"""Order list endpoint tests: GET /orders/me, GET /orders (admin)."""


async def test_list_my_orders_requires_auth(fresh_client):
    async with fresh_client() as anon:
        resp = await anon.get("/orders/me")
    assert resp.status_code == 401


async def test_admin_list_requires_admin(client, make_user, login, fresh_client):
    buyer = await make_user("buyer@example.com")
    await login(buyer["email"])

    resp = await client.get("/orders")
    assert resp.status_code == 403

    async with fresh_client() as anon:
        resp = await anon.get("/orders")
    assert resp.status_code == 401


async def test_list_my_orders_only_own(client, make_user, make_product, login, fresh_client):
    buyer = await make_user("buyer@example.com")
    other = await make_user("other@example.com")
    product = await make_product("SKU-LST", price_cents=500, stock_qty=10)
    await login(buyer["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 2}]})
    assert created.status_code == 201
    my_order_id = created.json()["data"]["id"]

    async with fresh_client() as other_client:
        await other_client.post("/auth/login", json={"email": other["email"], "password": "password123"})
        other_created = await other_client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    assert other_created.status_code == 201

    resp = await client.get("/orders/me")
    assert resp.status_code == 200
    body = resp.json()
    assert [order["id"] for order in body["items"]] == [my_order_id]
    assert body["total"] == 1
    assert body["items"][0]["total_cents"] == 1000
    assert body["items"][0]["items"] == [{"product_id": product["id"], "qty": 2, "unit_price_cents": 500}]


async def test_admin_list_sees_all_orders(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    admin = await make_user("admin@example.com", role="admin")
    product = await make_product("SKU-ADM-LST", price_cents=300, stock_qty=10)

    await login(buyer["email"])
    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    assert created.status_code == 201

    await login(admin["email"])
    resp = await client.get("/orders")
    assert resp.status_code == 200
    body = resp.json()
    assert [order["id"] for order in body["items"]] == [created.json()["data"]["id"]]
    assert body["total"] == 1


async def test_orders_bad_page_params(client, make_user, login):
    await make_user("admin@example.com", role="admin")
    await login("admin@example.com")

    resp = await client.get("/orders", params={"page": 0})
    assert resp.status_code == 422
    assert resp.json()["code"] == "validation_error"
