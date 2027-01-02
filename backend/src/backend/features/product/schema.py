from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from backend.pagination import PageParams


class ProductListParams(PageParams):
    """GET /products query params: pagination + optional search/stock filters."""

    q: str | None = Field(default=None, max_length=100)
    stock: Literal["in", "low", "out"] | None = None
    order: Literal["asc", "desc"] = "asc"


class ProductIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    description: str = ""
    price_cents: int = Field(ge=0)
    stock_qty: int = Field(default=0, ge=0)


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    price_cents: int | None = Field(default=None, ge=0)
    stock_qty: int | None = Field(default=None, ge=0)


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    price_cents: int
    stock_qty: int
