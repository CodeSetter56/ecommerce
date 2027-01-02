"""Order endpoint tests: checkout, stock invariants, transitions, full flow."""


async def test_checkout_requires_auth(fresh_client):
    async with fresh_client() as anon:
        resp = await anon.post("/orders", json={"items": [{"product_id": 1, "qty": 1}]})
    assert resp.status_code == 401


async def test_get_order_requires_auth(fresh_client):
    async with fresh_client() as anon:
        resp = await anon.get("/orders/1")
    assert resp.status_code == 401


async def test_checkout_creates_pending_order_and_decrements_stock(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    product = await make_product("SKU-CO", price_cents=1000, stock_qty=10)
    await login(buyer["email"])

    resp = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 3}]})
    assert resp.status_code == 201
    body = resp.json()
    assert body["message"] == "Order placed"
    data = body["data"]
    assert data["status"] == "pending"
    assert data["total_cents"] == 3000
    assert data["items"] == [{"product_id": product["id"], "qty": 3, "unit_price_cents": 1000}]

    stock = await client.get(f"/products/{product['id']}")
    assert stock.json()["stock_qty"] == 7


async def test_checkout_unknown_product_not_found(client, make_user, login):
    buyer = await make_user("buyer@example.com")
    await login(buyer["email"])

    resp = await client.post("/orders", json={"items": [{"product_id": 9999, "qty": 1}]})
    assert resp.status_code == 404


async def test_checkout_empty_items_validation_error(client, make_user, login):
    buyer = await make_user("buyer@example.com")
    await login(buyer["email"])

    resp = await client.post("/orders", json={"items": []})
    assert resp.status_code == 422


async def test_double_spend_rejected_with_conflict(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    product = await make_product("SKU-DS", price_cents=100, stock_qty=3)
    await login(buyer["email"])

    first = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 3}]})
    assert first.status_code == 201

    second = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    assert second.status_code == 409
    assert second.json()["code"] == "insufficient_stock"

    # Failed checkout must not decrement stock further.
    stock = await client.get(f"/products/{product['id']}")
    assert stock.json()["stock_qty"] == 0


async def test_get_order_forbidden_for_other_buyer(client, make_user, make_product, login, fresh_client):
    owner = await make_user("owner@example.com")
    other = await make_user("other@example.com")
    product = await make_product("SKU-OWN", price_cents=100, stock_qty=5)
    await login(owner["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    order_id = created.json()["data"]["id"]

    async with fresh_client() as other_client:
        await other_client.post(
            "/auth/login", json={"email": other["email"], "password": "password123"}
        )
        resp = await other_client.get(f"/orders/{order_id}")
    assert resp.status_code == 403


async def test_status_change_requires_admin(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    product = await make_product("SKU-ADM", price_cents=100, stock_qty=5)
    await login(buyer["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    order_id = created.json()["data"]["id"]

    resp = await client.post(f"/orders/{order_id}/status", json={"status": "paid"})
    assert resp.status_code == 403


async def test_invalid_transition_conflict(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    admin = await make_user("admin@example.com", role="admin")
    product = await make_product("SKU-TRN", price_cents=100, stock_qty=5)
    await login(buyer["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    order_id = created.json()["data"]["id"]

    # Admin attempts to skip paid: pending -> shipped is not allowed.
    await login(admin["email"])
    resp = await client.post(f"/orders/{order_id}/status", json={"status": "shipped"})
    assert resp.status_code == 409


async def test_cancel_pending_restores_stock(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    admin = await make_user("admin@example.com", role="admin")
    product = await make_product("SKU-CXL", price_cents=100, stock_qty=10)
    await login(buyer["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 4}]})
    order_id = created.json()["data"]["id"]

    await login(admin["email"])
    resp = await client.post(f"/orders/{order_id}/status", json={"status": "cancelled"})
    assert resp.status_code == 200
    assert resp.json()["message"] == "Order marked as cancelled"
    stock = await client.get(f"/products/{product['id']}")
    assert stock.json()["stock_qty"] == 10


async def test_delete_product_with_orders_conflict(client, make_user, make_product, login):
    buyer = await make_user("buyer@example.com")
    admin = await make_user("admin@example.com", role="admin")
    product = await make_product("SKU-DEL", price_cents=100, stock_qty=5)
    await login(buyer["email"])

    created = await client.post("/orders", json={"items": [{"product_id": product["id"], "qty": 1}]})
    assert created.status_code == 201

    await login(admin["email"])
    resp = await client.delete(f"/products/{product['id']}")
    assert resp.status_code == 409


async def test_full_flow_seed_login_checkout_approve_paid(client, make_user, make_product, login):
    buyer = await make_user("flow-buyer@example.com")
    admin = await make_user("flow-admin@example.com", role="admin")
    product_a = await make_product("SKU-FA", price_cents=1000, stock_qty=10)
    product_b = await make_product("SKU-FB", price_cents=500, stock_qty=4)

    # Buyer checks out: server re-prices from DB.
    await login(buyer["email"])
    resp = await client.post(
        "/orders", json={"items": [{"product_id": product_a["id"], "qty": 2}, {"product_id": product_b["id"], "qty": 1}]}
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["message"] == "Order placed"
    order_id = body["data"]["id"]
    assert body["data"]["status"] == "pending"
    assert body["data"]["total_cents"] == 2500

    stock_a = await client.get(f"/products/{product_a['id']}")
    stock_b = await client.get(f"/products/{product_b['id']}")
    assert stock_a.json()["stock_qty"] == 8
    assert stock_b.json()["stock_qty"] == 3

    # Admin approves, then ships and delivers.
    await login(admin["email"])
    resp = await client.post(f"/orders/{order_id}/status", json={"status": "paid"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["message"] == "Order marked as paid"
    assert body["data"]["status"] == "paid"

    resp = await client.post(f"/orders/{order_id}/status", json={"status": "shipped"})
    assert resp.status_code == 200
    assert resp.json()["data"]["status"] == "shipped"

    resp = await client.post(f"/orders/{order_id}/status", json={"status": "delivered"})
    assert resp.status_code == 200
    assert resp.json()["data"]["status"] == "delivered"
