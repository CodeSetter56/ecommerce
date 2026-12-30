from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.errors import NotFoundError
from backend.models import User
from backend.pagination import PageParams


async def get_user(db: AsyncSession, user_id: UUID) -> User:
    user = await db.get(User, user_id)
    if user is None:
        raise NotFoundError("user not found")
    return user


async def list_users(db: AsyncSession, params: PageParams) -> tuple[list[User], int]:
    total = await db.scalar(select(func.count()).select_from(User))
    stmt = select(User).order_by(User.username).offset((params.page - 1) * params.limit).limit(params.limit)
    result = await db.execute(stmt)
    return list(result.scalars().all()), total or 0
