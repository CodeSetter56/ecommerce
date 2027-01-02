from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.errors import ConflictError, NotFoundError
from backend.models import OrderItem, Product

from .schema import ProductIn, ProductListParams, ProductUpdate


async def list_products(db: AsyncSession, params: ProductListParams) -> tuple[list[Product], int]:
    stmt = select(Product)
    if params.q and params.q.strip():
        needle = f"%{params.q.strip()}%"
        stmt = stmt.where(or_(Product.name.ilike(needle), Product.description.ilike(needle)))
    if params.stock == "in":
        stmt = stmt.where(Product.stock_qty > 0)
    elif params.stock == "low":
        stmt = stmt.where(and_(Product.stock_qty > 0, Product.stock_qty <= 5))
    elif params.stock == "out":
        stmt = stmt.where(Product.stock_qty <= 0)
    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    id_order = Product.id.desc() if params.order == "desc" else Product.id.asc()
    result = await db.execute(
        stmt.order_by(id_order).offset((params.page - 1) * params.limit).limit(params.limit)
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
