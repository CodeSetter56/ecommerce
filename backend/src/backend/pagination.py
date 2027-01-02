from typing import TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PageParams(BaseModel):
    """Shared list-endpoint query params: 1-based page, limit capped at 100."""

    page: int = Field(default=1, ge=1)
    limit: int = Field(default=20, ge=1, le=100)


class Paged[T](BaseModel):
    """Paged list envelope returned by every paginated endpoint."""

    items: list[T]
    total: int


class Mutated[T](BaseModel):
    """Mutation response envelope returned by every mutating endpoint.

    `data` is the resulting entity (or None when nothing is returned);
    `message` is user-facing text owned by the controller layer.
    """

    data: T | None
    message: str
