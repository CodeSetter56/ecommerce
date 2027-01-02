from sqlalchemy.ext.asyncio import AsyncSession

from backend.pagination import Mutated, Paged

from . import schema, service


async def list_products(db: AsyncSession, params: schema.ProductListParams) -> Paged[schema.ProductOut]:
    products, total = await service.list_products(db, params)
    return Paged[schema.ProductOut](
        items=[schema.ProductOut.model_validate(prod) for prod in products], total=total
    )


async def get_product(db: AsyncSession, product_id: int) -> schema.ProductOut:
    product = await service.get_product(db, product_id)
    return schema.ProductOut.model_validate(product)


async def create_product(db: AsyncSession, data: schema.ProductIn) -> Mutated[schema.ProductOut]:
    product = await service.create_product(db, data)
    return Mutated(data=schema.ProductOut.model_validate(product), message="Product created")


async def update_product(
    db: AsyncSession, product_id: int, data: schema.ProductUpdate
) -> Mutated[schema.ProductOut]:
    product = await service.update_product(db, product_id, data)
    return Mutated(data=schema.ProductOut.model_validate(product), message="Product updated")


async def delete_product(db: AsyncSession, product_id: int) -> Mutated[None]:
    await service.delete_product(db, product_id)
    return Mutated(data=None, message="Product deleted")
