from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from backend.pagination import Paged, PageParams

from . import schema, service


async def me(db: AsyncSession, user_id: UUID) -> schema.UserOut:
    user = await service.get_user(db, user_id)
    return schema.UserOut.model_validate(user)


async def list_users(db: AsyncSession, params: PageParams) -> Paged[schema.UserOut]:
    users, total = await service.list_users(db, params)
    return Paged[schema.UserOut](items=[schema.UserOut.model_validate(u) for u in users], total=total)
