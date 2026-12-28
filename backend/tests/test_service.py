"""Service-level tests: pricing/stock invariants and transition rules, no HTTP layer."""

import pytest
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker

from backend.errors import ConflictError, InsufficientStockError
from backend.features.order.schema import CheckoutIn, OrderItemIn
from backend.features.order.service import checkout, transition
from backend.models import Product


@pytest.fixture
async def db(engine: AsyncEngine):
    factory = async_sessionmaker(engine, expire_on_commit=False)
    async with factory() as session:
        yield session


def _lines(*pairs: tuple[int, int]) -> CheckoutIn:
    return CheckoutIn(items=[OrderItemIn(product_id=pid, qty=qty) for pid, qty in pairs])


async def test_checkout_total_is_repriced_from_db(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    prod_a = await make_product("SKU-A", price_cents=1000, stock_qty=5)
    prod_b = await make_product("SKU-B", price_cents=500, stock_qty=5)

    order, items = await checkout(db, user["id"], _lines((prod_a["id"], 2), (prod_b["id"], 1)))

    assert order.status == "pending"
    assert order.total_cents == 2500
    assert [(item.product_id, item.qty, item.unit_price_cents) for item in items] == [
        (prod_a["id"], 2, 1000),
        (prod_b["id"], 1, 500),
    ]


async def test_checkout_decrements_stock_exactly(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    product = await make_product("SKU-STK", price_cents=100, stock_qty=10)

    order, _ = await checkout(db, user["id"], _lines((product["id"], 4)))

    assert (await db.get(Product, product["id"])).stock_qty == 6
    assert order.total_cents == 400


async def test_insufficient_stock_raises_and_rolls_back(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    product = await make_product("SKU-LOW", price_cents=100, stock_qty=2)

    with pytest.raises(InsufficientStockError):
        await checkout(db, user["id"], _lines((product["id"], 5)))
    await db.rollback()

    assert (await db.get(Product, product["id"])).stock_qty == 2


async def test_failed_second_line_rolls_back_first_decrement(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    prod_a = await make_product("SKU-OK", price_cents=100, stock_qty=10)
    prod_b = await make_product("SKU-LOW", price_cents=100, stock_qty=1)

    with pytest.raises(InsufficientStockError):
        await checkout(db, user["id"], _lines((prod_a["id"], 3), (prod_b["id"], 5)))
    # Session close rolls back at the HTTP layer; mirror that here.
    await db.rollback()

    assert (await db.get(Product, prod_a["id"])).stock_qty == 10


async def test_transition_rules_and_full_path(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    product = await make_product("SKU-TRN", price_cents=100, stock_qty=5)
    order, _ = await checkout(db, user["id"], _lines((product["id"], 1)))

    for bad in ("shipped", "delivered"):
        with pytest.raises(ConflictError):
            await transition(db, order.id, bad)

    order, _ = await transition(db, order.id, "paid")
    assert order.status == "paid"
    with pytest.raises(ConflictError):
        await transition(db, order.id, "cancelled")

    order, _ = await transition(db, order.id, "shipped")
    assert order.status == "shipped"
    with pytest.raises(ConflictError):
        await transition(db, order.id, "paid")

    order, _ = await transition(db, order.id, "delivered")
    assert order.status == "delivered"
    with pytest.raises(ConflictError):
        await transition(db, order.id, "shipped")


async def test_cancel_restores_stock(db: AsyncSession, make_user, make_product):
    user = await make_user("buyer@example.com")
    product = await make_product("SKU-CXL", price_cents=100, stock_qty=10)

    order, _ = await checkout(db, user["id"], _lines((product["id"], 4)))
    assert (await db.get(Product, product["id"])).stock_qty == 6

    order, items = await transition(db, order.id, "cancelled")
    assert order.status == "cancelled"
    assert (await db.get(Product, product["id"])).stock_qty == 10
    assert sum(item.qty for item in items) == 4
