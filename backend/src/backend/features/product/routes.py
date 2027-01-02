from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from backend.deps import get_db, require_admin
from backend.models import User
from backend.pagination import Mutated, Paged

from . import controller
from .schema import ProductIn, ProductListParams, ProductOut, ProductUpdate

router = APIRouter(prefix="/products", tags=["product"])


@router.get("", response_model=Paged[ProductOut])
async def list_products(params: ProductListParams = Depends(), db: AsyncSession = Depends(get_db)):
    return await controller.list_products(db=db, params=params)


@router.get("/{product_id}", response_model=ProductOut)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    return await controller.get_product(db=db, product_id=product_id)


@router.post("", status_code=201, response_model=Mutated[ProductOut])
async def create_product(body: ProductIn, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    return await controller.create_product(db=db, data=body)


@router.put("/{product_id}", response_model=Mutated[ProductOut])
async def update_product(
    product_id: int, body: ProductUpdate, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    return await controller.update_product(db=db, product_id=product_id, data=body)


@router.delete("/{product_id}", response_model=Mutated[None])
async def delete_product(product_id: int, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    return await controller.delete_product(db=db, product_id=product_id)
