from collections.abc import AsyncIterator

from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine

from backend.core.config import settings
from backend.core.security import decode_access_token
from backend.errors import ForbiddenError, UnauthorizedError
from backend.models import User


async def get_engine() -> AsyncIterator[AsyncEngine]:
    """App-scoped engine: created once at startup, disposed at shutdown."""
    engine = create_async_engine(settings.database_url)
    yield engine
    await engine.dispose()


# Shared Depends object so every route resolves the same engine instance.
engine_dep = Depends(get_engine, scope="lifespan")


async def get_db(engine: AsyncEngine = engine_dep) -> AsyncIterator[AsyncSession]:
    """Yield a request-scoped session; commit/rollback handled by callers via the context manager."""
    async with async_sessionmaker(engine, expire_on_commit=False)() as session:
        yield session


async def get_current_user(request: Request, db: AsyncSession = Depends(get_db)) -> User:
    """Load the user from the access-token cookie; 401 if absent/invalid/gone."""
    token = request.cookies.get("access_token")
    if not token:
        raise UnauthorizedError("not authenticated")
    user_id = decode_access_token(token)
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if user is None:
        raise UnauthorizedError("user no longer exists")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    """Pass through only admin users; 403 otherwise."""
    if user.role != "admin":
        raise ForbiddenError("admin access required")
    return user
