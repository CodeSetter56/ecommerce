from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from backend.deps import get_current_user, get_db, require_admin
from backend.models import User
from backend.pagination import Mutated, Paged, PageParams

from . import controller
from .schema import CheckoutIn, OrderOut, StatusChange

router = APIRouter(prefix="/orders", tags=["order"])


@router.post("", status_code=201, response_model=Mutated[OrderOut])
async def checkout(body: CheckoutIn, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await controller.checkout(db=db, user_id=user.id, data=body)


@router.get("/me", response_model=Paged[OrderOut])
async def list_my_orders(
    params: PageParams = Depends(), user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    return await controller.list_orders(db=db, user_id=user.id, params=params)


@router.get("", response_model=Paged[OrderOut])
async def list_all_orders(
    params: PageParams = Depends(), admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    return await controller.list_orders(db=db, user_id=None, params=params)


@router.get("/{order_id}", response_model=OrderOut)
async def get_order(order_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await controller.get_order(db=db, order_id=order_id, viewer=user)


@router.post("/{order_id}/status", response_model=Mutated[OrderOut])
async def change_status(
    order_id: int, body: StatusChange, admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)
):
    return await controller.change_status(db=db, order_id=order_id, status=body.status)
