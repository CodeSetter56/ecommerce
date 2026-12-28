from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from backend.errors import ConflictError, ForbiddenError, InsufficientStockError, NotFoundError
from backend.models import Order, OrderItem, Product, User

from .schema import CheckoutIn

ALLOWED_TRANSITIONS: dict[str, frozenset[str]] = {
    "pending": frozenset({"paid", "cancelled"}),
    "paid": frozenset({"shipped"}),
    "shipped": frozenset({"delivered"}),
}


async def checkout(db: AsyncSession, user_id: UUID, data: CheckoutIn) -> tuple[Order, list[OrderItem]]:
    """Create a pending order; re-prices from DB and decrements stock atomically."""
    order = Order(user_id=user_id, status="pending")
    items: list[OrderItem] = []
    total = 0
    for line in data.items:
        product = await db.get(Product, line.product_id)
        if product is None:
            raise NotFoundError("product not found")
        result = await db.execute(
            update(Product)
            .where(Product.id == product.id, Product.stock_qty >= line.qty)
            .values(stock_qty=Product.stock_qty - line.qty)
        )
        if result.rowcount != 1:
            raise InsufficientStockError(f"insufficient stock for {product.name}")
        items.append(OrderItem(product_id=product.id, qty=line.qty, unit_price_cents=product.price_cents))
        total += product.price_cents * line.qty
    order.total_cents = total
    db.add(order)
    await db.flush()
    for item in items:
        item.order_id = order.id
        db.add(item)
    await db.commit()
    return order, items


async def get_order(db: AsyncSession, order_id: int, viewer: User) -> tuple[Order, list[OrderItem]]:
    order = await db.get(Order, order_id)
    if order is None:
        raise NotFoundError("order not found")
    if viewer.id != order.user_id and viewer.role != "admin":
        raise ForbiddenError("not your order")
    result = await db.execute(select(OrderItem).where(OrderItem.order_id == order.id))
    return order, list(result.scalars().all())


async def list_orders(db: AsyncSession, user_id: UUID | None) -> list[tuple[Order, list[OrderItem]]]:
    """List orders newest first; restrict to one buyer when user_id is given."""
    stmt = select(Order).order_by(Order.id.desc())
    if user_id is not None:
        stmt = stmt.where(Order.user_id == user_id)
    orders = list((await db.execute(stmt)).scalars().all())
    items_by_order: dict[int, list[OrderItem]] = {}
    if orders:
        result = await db.execute(select(OrderItem).where(OrderItem.order_id.in_([order.id for order in orders])))
        for item in result.scalars():
            items_by_order.setdefault(item.order_id, []).append(item)
    return [(order, items_by_order.get(order.id, [])) for order in orders]


async def transition(db: AsyncSession, order_id: int, new_status: str) -> tuple[Order, list[OrderItem]]:
    order = await db.get(Order, order_id)
    if order is None:
        raise NotFoundError("order not found")
    allowed = ALLOWED_TRANSITIONS.get(order.status, frozenset())
    if new_status not in allowed:
        raise ConflictError(f"cannot move from {order.status} to {new_status}")
    result = await db.execute(select(OrderItem).where(OrderItem.order_id == order.id))
    items = list(result.scalars().all())
    if new_status == "cancelled":
        for item in items:
            product = await db.get(Product, item.product_id)
            if product is not None:
                product.stock_qty += item.qty
    order.status = new_status
    await db.commit()
    return order, items
