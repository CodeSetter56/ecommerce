from uuid import UUID

from fastapi import Response
from sqlalchemy.ext.asyncio import AsyncSession

from backend.core.config import settings
from backend.core.security import decode_refresh_token
from backend.errors import UnauthorizedError

from . import schema, service



def _set_cookies(response: Response, access: str, refresh: str) -> None:
    response.set_cookie(
        "access_token",
        access,
        max_age=settings.access_token_minutes * 60,
        path="/",
        httponly=True,
        samesite="lax",
    )

    response.set_cookie(
        "refresh_token",
        refresh,
        max_age=settings.refresh_token_days * 86400,
        path="/api/auth/",
        httponly=True,
        samesite="lax",
    )


def _clear_cookies(response: Response) -> None:
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path=settings.refresh_cookie_path)

    # Remove the old cookie created with the previous path.
    response.delete_cookie("refresh_token", path="/auth/")



async def register(db: AsyncSession, body: schema.RegisterRequest, response: Response) -> schema.UserOut:
    user = await service.register(db, body.email, body.username, body.password)
    access, refresh = await service.issue_session(db, user.id)
    _set_cookies(response, access, refresh)
    return schema.UserOut.model_validate(user)


async def login(db: AsyncSession, email: str, password: str, response: Response) -> schema.UserOut:
    user, access, refresh = await service.login(db, email, password)
    _set_cookies(response, access, refresh)
    return schema.UserOut.model_validate(user)


async def refresh(db: AsyncSession, token: str | None, response: Response) -> schema.UserOut:
    if not token:
        raise UnauthorizedError("refresh cookie missing")
    user, access, new_refresh = await service.rotate_refresh(db, token)
    _set_cookies(response, access, new_refresh)
    return schema.UserOut.model_validate(user)


async def logout(db: AsyncSession, response: Response, user_id: UUID, refresh_token: str | None) -> None:
    if refresh_token:
        try:
            _, jti = decode_refresh_token(refresh_token)
        except UnauthorizedError:
            pass  # malformed cookie: nothing to revoke server-side
        else:
            await service.revoke_session(db, user_id, jti)
    _clear_cookies(response)
