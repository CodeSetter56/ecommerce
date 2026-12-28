"""Seed script: sample users + products for dev/tests.

No admin is created in code — promote one seeded user to `admin` by editing
role directly in Postgres. Safe to re-run: existing emails/names are skipped.
"""

import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from backend.core.config import settings
from backend.core.security import hash_password
from backend.models import Product, User

USERS: list[tuple[str, str, str]] = [
    ("buyer1@example.com", "buyer1", "password123"),
    ("buyer2@example.com", "buyer2", "password123"),
]

PRODUCTS: list[tuple[str, str, int, int]] = [
    ("Mechanical Keyboard", "Hot-swappable keyboard with brown switches.", 8999, 50),
    ("Wireless Mouse", "Ergonomic wireless mouse, 4K DPI.", 3999, 100),
    ("USB-C Cable", "Braided USB-C to USB-C cable, 1 m.", 1499, 200),
    ("Laptop Stand", "Aluminium laptop stand with adjustable height.", 2499, 75),
    ("Monitor Light Bar", "LED light bar for desk setups.", 1999, 60),
    ("Webcam HD", "Full-HD webcam with built-in microphone.", 4499, 40),
]


async def seed() -> None:
    engine = create_async_engine(settings.database_url)
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    try:
        async with session_factory() as db:
            existing_emails = set((await db.execute(select(User.email))).scalars())
            for email, username, password in USERS:
                if email in existing_emails:
                    print(f"skip user {email} (exists)")
                    continue
                db.add(User(email=email, username=username, password_hash=hash_password(password), role="buyer"))
                print(f"created user {email}")

            existing_names = set((await db.execute(select(Product.name))).scalars())
            for name, description, price_cents, stock_qty in PRODUCTS:
                if name in existing_names:
                    print(f"skip product {name} (exists)")
                    continue
                db.add(Product(name=name, description=description, price_cents=price_cents, stock_qty=stock_qty))
                print(f"created product {name}")

            await db.commit()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
