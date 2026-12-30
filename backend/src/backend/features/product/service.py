from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.errors import ConflictError, NotFoundError
from backend.models import OrderItem, Product
from backend.pagination import PageParams

from .schema import ProductIn, ProductUpdate


async def list_products(db: AsyncSession, params: PageParams) -> tuple[list[Product], int]:
    total = await db.scalar(select(func.count()).select_from(Product))
    result = await db.execute(
        select(Product).order_by(Product.id).offset((params.page - 1) * params.limit).limit(params.limit)
    )
    return list(result.scalars().all()), total or 0


async def get_product(db: AsyncSession, product_id: int) -> Product:
    product = await db.get(Product, product_id)
    if product is None:
        raise NotFoundError("product not found")
    return product


async def create_product(db: AsyncSession, data: ProductIn) -> Product:
    product = Product(**data.model_dump())
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product


async def update_product(db: AsyncSession, product_id: int, data: ProductUpdate) -> Product:
    product = await get_product(db, product_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    await db.commit()
    await db.refresh(product)
    return product


async def delete_product(db: AsyncSession, product_id: int) -> None:
    product = await get_product(db, product_id)
    in_use = await db.scalar(select(OrderItem.product_id).where(OrderItem.product_id == product_id))
    if in_use is not None:
        raise ConflictError("product has orders")
    await db.delete(product)
    await db.commit()
