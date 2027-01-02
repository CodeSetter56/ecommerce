"""Shared fixtures: real Postgres (ecommerce_test), async client, clean tables per test."""

import os
import subprocess
import sys
from collections.abc import AsyncIterator
from pathlib import Path

os.environ["DATABASE_URL"] = "postgresql+asyncpg://postgres:postgres@localhost:5432/ecommerce_test"
os.environ["REFRESH_COOKIE_PATH"] = "/auth/"

import httpx
import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine

from backend.core.security import hash_password
from backend.deps import get_engine
from backend.main import app
from backend.models import Order, OrderItem, Product, User

BACKEND_DIR = Path(__file__).resolve().parent.parent
TEST_DB_URL = os.environ["DATABASE_URL"]
_TABLES = "order_items, orders, refresh_tokens, products, users"

_ENSURE_AND_MIGRATE = """
import asyncio
import asyncpg


async def ensure_db() -> None:
    conn = await asyncpg.connect("postgresql://postgres:postgres@localhost:5432/postgres")
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname = 'ecommerce_test'")
        if not exists:
            await conn.execute('CREATE DATABASE "ecommerce_test"')
    finally:
        await conn.close()


asyncio.run(ensure_db())

import alembic.command
from alembic.config import Config

alembic.command.upgrade(Config("alembic.ini"), "head")
"""


_lifespan_state: dict[str, object] | None = None


@pytest.fixture(scope="session")
def migrated() -> None:
    env = dict(os.environ, DATABASE_URL=TEST_DB_URL)
    subprocess.run([sys.executable, "-c", _ENSURE_AND_MIGRATE], cwd=BACKEND_DIR, check=True, env=env)


@pytest.fixture(scope="session", autouse=True)
async def engine(migrated: None) -> AsyncIterator[AsyncEngine]:
    global _lifespan_state
    eng = create_async_engine(TEST_DB_URL)

    async def _override_get_engine() -> AsyncEngine:
        return eng

    app.dependency_overrides[get_engine] = _override_get_engine
    try:
        # Run the app lifespan so lifespan-scoped deps (engine_dep) resolve against our override.
        async with app.router.lifespan_context(app) as lifespan_state:
            _lifespan_state = dict(lifespan_state or {})
            yield eng
    finally:
        app.dependency_overrides.pop(get_engine, None)
        await eng.dispose()


class _StatefulApp:
    """ASGI wrapper that injects the captured lifespan state into each request scope."""

    def __init__(self, inner) -> None:
        self._inner = inner

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] in ("http", "websocket") and _lifespan_state is not None:
            scope.setdefault("state", {}).update(_lifespan_state)
        await self._inner(scope, receive, send)


@pytest.fixture(scope="session")
def test_app() -> _StatefulApp:
    return _StatefulApp(app)


@pytest.fixture(autouse=True)
async def _clean_tables(engine: AsyncEngine) -> AsyncIterator[None]:
    async with engine.begin() as conn:
        await conn.execute(text(f"TRUNCATE {_TABLES} RESTART IDENTITY CASCADE"))


@pytest.fixture
async def client(test_app: _StatefulApp) -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=test_app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.fixture
def fresh_client(test_app: _StatefulApp):
    def _make() -> httpx.AsyncClient:
        return httpx.AsyncClient(transport=httpx.ASGITransport(app=test_app), base_url="http://test")

    return _make


@pytest.fixture
async def make_user(engine: AsyncEngine):
    async def _make(email: str, role: str = "buyer", password: str = "password123", username: str | None = None) -> dict:
        factory = async_sessionmaker(engine, expire_on_commit=False)
        name = username or email.split("@")[0][:32]
        async with factory() as session:
            user = User(email=email, username=name, password_hash=hash_password(password), role=role)
            session.add(user)
            await session.commit()
            await session.refresh(user)
            return {"id": user.id, "email": email, "username": name, "role": role, "password": password}

    return _make


@pytest.fixture
async def make_product(engine: AsyncEngine):
    async def _make(
        name: str = "Test Product", price_cents: int = 1000, stock_qty: int = 10, description: str = ""
    ) -> dict:
        factory = async_sessionmaker(engine, expire_on_commit=False)
        async with factory() as session:
            product = Product(name=name, description=description, price_cents=price_cents, stock_qty=stock_qty)
            session.add(product)
            await session.commit()
            await session.refresh(product)
            return {"id": product.id, "name": name, "price_cents": price_cents, "stock_qty": stock_qty}

    return _make


@pytest.fixture
async def login(client: httpx.AsyncClient):
    async def _do(email: str, password: str = "password123") -> None:
        resp = await client.post("/auth/login", json={"email": email, "password": password})
        assert resp.status_code == 200, f"login failed for {email}: {resp.text}"

    return _do


_SAMPLE_USERS = [("buyer1@example.com", "buyer1"), ("buyer2@example.com", "buyer2")]
_SAMPLE_PRODUCTS = [
    ("Mechanical Keyboard", "Hot-swappable keyboard with brown switches.", 8999, 50),
    ("Wireless Mouse", "Ergonomic wireless mouse, 4K DPI.", 3999, 100),
    ("USB-C Cable", "Braided USB-C to USB-C cable, 1 m.", 1499, 200),
    ("Laptop Stand", "Aluminium laptop stand with adjustable height.", 2499, 75),
    ("Monitor Light Bar", "LED light bar for desk setups.", 1999, 60),
    ("Webcam HD", "Full-HD webcam with built-in microphone.", 4499, 40),
]


@pytest.fixture(scope="session", autouse=True)
async def _leave_sample_data(engine: AsyncEngine) -> AsyncIterator[None]:
    """After all tests, leave a sample dataset in ecommerce_test for psql inspection."""
    yield
    factory = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as conn:
        await conn.execute(text(f"TRUNCATE {_TABLES} RESTART IDENTITY CASCADE"))
    users = [User(email=e, username=u, password_hash=hash_password("password123"), role="buyer") for e, u in _SAMPLE_USERS]
    products = [Product(name=n, description=d, price_cents=p, stock_qty=s) for n, d, p, s in _SAMPLE_PRODUCTS]
    async with factory() as db:
        db.add_all(users + products)
        await db.commit()
        order = Order(user_id=users[0].id, status="pending", total_cents=2 * 8999 + 3999)
        db.add(order)
        await db.flush()
        db.add_all(
            [
                OrderItem(order_id=order.id, product_id=products[0].id, qty=2, unit_price_cents=8999),
                OrderItem(order_id=order.id, product_id=products[1].id, qty=1, unit_price_cents=3999),
            ]
        )
        products[0].stock_qty -= 2
        products[1].stock_qty -= 1
        await db.commit()
