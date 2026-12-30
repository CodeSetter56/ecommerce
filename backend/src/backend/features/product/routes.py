from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from backend.deps import get_db, require_admin
from backend.models import User
from backend.pagination import Paged, PageParams

from . import controller
from .schema import ProductIn, ProductOut, ProductUpdate

router = APIRouter(prefix="/products", tags=["product"])


@router.get("", response_model=Paged[ProductOut])
async def list_products(params: PageParams = Depends(), db: AsyncSession = Depends(get_db)):
    return await controller.list_products(db=db, params=params)


@router.get("/{product_id}", response_model=ProductOut)
async def get_product(product_id: int, db: AsyncSession = Depends(get_db)):
    return await controller.get_product(db=db, product_id=product_id)


@router.post("", status_code=201, response_model=ProductOut)
async def create_product(body: ProductIn, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    return await controller.create_product(db=db, data=body)


@router.put("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: int, body: ProductUpdate, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    return await controller.update_product(db=db, product_id=product_id, data=body)


@router.delete("/{product_id}", status_code=204)
async def delete_product(product_id: int, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    await controller.delete_product(db=db, product_id=product_id)
