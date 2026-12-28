from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from . import schema, service


async def me(db: AsyncSession, user_id: UUID) -> schema.UserOut:
    user = await service.get_user(db, user_id)
    return schema.UserOut.model_validate(user)


async def list_users(db: AsyncSession) -> list[schema.UserOut]:
    users = await service.list_users(db)
    return [schema.UserOut.model_validate(u) for u in users]
