from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from backend.models import Order, OrderItem, User
from backend.pagination import Mutated, Paged, PageParams

from . import schema, service


def _to_out(order: Order, items: list[OrderItem]) -> schema.OrderOut:
    return schema.OrderOut(
        id=order.id,
        user_id=order.user_id,
        status=order.status,
        total_cents=order.total_cents,
        items=[
            schema.OrderItemOut(
                product_id=item.product_id, qty=item.qty, unit_price_cents=item.unit_price_cents
            )
            for item in items
        ],
    )


async def checkout(db: AsyncSession, user_id: UUID, data: schema.CheckoutIn) -> Mutated[schema.OrderOut]:
    order, items = await service.checkout(db, user_id, data)
    return Mutated(data=_to_out(order, items), message="Order placed")


async def get_order(db: AsyncSession, order_id: int, viewer: User) -> schema.OrderOut:
    order, items = await service.get_order(db, order_id, viewer)
    return _to_out(order, items)


async def list_orders(db: AsyncSession, user_id: UUID | None, params: PageParams) -> Paged[schema.OrderOut]:
    pairs, total = await service.list_orders(db, user_id, params)
    return Paged[schema.OrderOut](items=[_to_out(order, items) for order, items in pairs], total=total)


async def change_status(db: AsyncSession, order_id: int, status: str) -> Mutated[schema.OrderOut]:
    order, items = await service.transition(db, order_id, status)
    return Mutated(data=_to_out(order, items), message=f"Order marked as {status}")
