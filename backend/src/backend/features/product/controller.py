from sqlalchemy.ext.asyncio import AsyncSession

from . import schema, service


async def list_products(db: AsyncSession) -> list[schema.ProductOut]:
    products = await service.list_products(db)
    return [schema.ProductOut.model_validate(prod) for prod in products]


async def get_product(db: AsyncSession, product_id: int) -> schema.ProductOut:
    product = await service.get_product(db, product_id)
    return schema.ProductOut.model_validate(product)


async def create_product(db: AsyncSession, data: schema.ProductIn) -> schema.ProductOut:
    product = await service.create_product(db, data)
    return schema.ProductOut.model_validate(product)


async def update_product(db: AsyncSession, product_id: int, data: schema.ProductUpdate) -> schema.ProductOut:
    product = await service.update_product(db, product_id, data)
    return schema.ProductOut.model_validate(product)


async def delete_product(db: AsyncSession, product_id: int) -> None:
    await service.delete_product(db, product_id)
