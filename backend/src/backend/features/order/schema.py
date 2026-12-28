from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field


class OrderItemIn(BaseModel):
    product_id: int
    qty: int = Field(ge=1)


class CheckoutIn(BaseModel):
    items: list[OrderItemIn] = Field(min_length=1)


class StatusChange(BaseModel):
    status: Literal["paid", "shipped", "delivered", "cancelled"]


class OrderItemOut(BaseModel):
    product_id: int
    qty: int
    unit_price_cents: int


class OrderOut(BaseModel):
    id: int
    user_id: UUID
    status: str
    total_cents: int
    items: list[OrderItemOut] = []
