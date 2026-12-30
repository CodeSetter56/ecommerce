"""Product endpoint tests: public reads, admin writes, 401/403/422."""


async def test_list_products_public(client, make_product):
    await make_product("Alpha", price_cents=500)
    await make_product("Beta", price_cents=750)

    resp = await client.get("/products")
    assert resp.status_code == 200
    body = resp.json()
    assert [prod["name"] for prod in body["items"]] == ["Alpha", "Beta"]
    assert body["total"] == 2
    assert body["items"][0]["price_cents"] == 500


async def test_list_products_pagination(client, make_product):
    for i in range(5):
        await make_product(f"P{i}", price_cents=100 + i)

    resp = await client.get("/products", params={"page": 2, "limit": 2})
    assert resp.status_code == 200
    body = resp.json()
    assert [prod["name"] for prod in body["items"]] == ["P2", "P3"]
    assert body["total"] == 5


async def test_list_products_bad_page_params(client):
    for params in ({"page": 0}, {"limit": 101}):
        resp = await client.get("/products", params=params)
        assert resp.status_code == 422
        assert resp.json()["code"] == "validation_error"


async def test_get_product_by_id(client, make_product):
    product = await make_product("One", price_cents=1234)

    resp = await client.get(f"/products/{product['id']}")
    assert resp.status_code == 200
    body = resp.json()
    assert body["name"] == "One"
    assert body["price_cents"] == 1234


async def test_get_product_not_found(client):
    resp = await client.get("/products/9999")
    assert resp.status_code == 404
    assert resp.json()["code"] == "not_found"


async def test_create_requires_auth(fresh_client):
    async with fresh_client() as anon:
        resp = await anon.post(
            "/products", json={"name": "X", "price_cents": 100, "stock_qty": 5}
        )
    assert resp.status_code == 401


async def test_create_forbidden_for_buyer(client, make_user):
    await make_user("buyer@example.com")
    await client.post("/auth/login", json={"email": "buyer@example.com", "password": "password123"})

    resp = await client.post(
        "/products", json={"name": "X", "price_cents": 100, "stock_qty": 5}
    )
    assert resp.status_code == 403


async def test_create_as_admin(client, make_user):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})

    resp = await client.post(
        "/products", json={"name": "New", "price_cents": 999, "stock_qty": 7}
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["name"] == "New"
    assert body["price_cents"] == 999
    assert body["stock_qty"] == 7


async def test_create_validation_error(client, make_user):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})

    resp = await client.post(
        "/products", json={"name": "Bad", "price_cents": -5, "stock_qty": 0}
    )
    assert resp.status_code == 422


async def test_update_product_as_admin(client, make_user, make_product):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})
    product = await make_product("Update Me", price_cents=100)

    resp = await client.put(
        f"/products/{product['id']}",
        json={"name": "Renamed", "price_cents": 250, "stock_qty": 3},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["name"] == "Renamed"
    assert body["price_cents"] == 250


async def test_update_partial_only_price(client, make_user, make_product):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})
    product = await make_product("Partial", price_cents=100)

    resp = await client.put(f"/products/{product['id']}", json={"price_cents": 555})
    assert resp.status_code == 200
    body = resp.json()
    assert body["name"] == "Partial"
    assert body["description"] == ""
    assert body["price_cents"] == 555
    assert body["stock_qty"] == 10


async def test_update_validation_error(client, make_user):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})

    resp = await client.put("/products/1", json={"price_cents": -5})
    assert resp.status_code == 422


async def test_delete_product_as_admin(client, make_user, make_product):
    await make_user("admin@example.com", role="admin")
    await client.post("/auth/login", json={"email": "admin@example.com", "password": "password123"})
    product = await make_product("Delete Me")

    resp = await client.delete(f"/products/{product['id']}")
    assert resp.status_code == 204

    gone = await client.get(f"/products/{product['id']}")
    assert gone.status_code == 404


async def test_delete_product_forbidden_for_buyer(client, make_user, make_product):
    await make_user("buyer@example.com")
    await client.post("/auth/login", json={"email": "buyer@example.com", "password": "password123"})
    product = await make_product("Delete Me")

    resp = await client.delete(f"/products/{product['id']}")
    assert resp.status_code == 403
