import hashlib
from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.core.security import (
    create_access_token,
    create_refresh_token,
    decode_refresh_token,
    hash_password,
    verify_password,
)
from backend.errors import ConflictError, UnauthorizedError
from backend.models import RefreshToken, User


def jti_hash(jti: str) -> str:
    return hashlib.sha256(jti.encode()).hexdigest()


async def register(db: AsyncSession, email: str, username: str, password: str) -> User:
    existing = await db.scalar(select(User).where(User.email == email))
    if existing is not None:
        raise ConflictError("email already registered")
    taken = await db.scalar(select(User.id).where(User.username == username))
    if taken is not None:
        raise ConflictError("username already taken")
    user = User(email=email, username=username, password_hash=hash_password(password), role="buyer")
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def authenticate(db: AsyncSession, email: str, password: str) -> User:
    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if user is None or not verify_password(password, user.password_hash):
        raise UnauthorizedError("invalid credentials")
    return user


async def issue_session(db: AsyncSession, user_id: UUID) -> tuple[str, str]:
    """Create an access+refresh pair and record the refresh jti; returns (access, refresh)."""
    access = create_access_token(user_id)
    refresh, jti = create_refresh_token(user_id)
    db.add(RefreshToken(user_id=user_id, jti_hash=jti_hash(jti)))
    await db.commit()
    return access, refresh


async def login(db: AsyncSession, email: str, password: str) -> tuple[User, str, str]:
    user = await authenticate(db, email, password)
    access, refresh = await issue_session(db, user.id)
    return user, access, refresh


async def rotate_refresh(db: AsyncSession, token: str) -> tuple[User, str, str]:
    """Rotate a valid refresh token; an unknown/replayed jti revokes all of the user's sessions."""
    user_id, jti = decode_refresh_token(token)
    row = (await db.execute(select(RefreshToken).where(RefreshToken.jti_hash == jti_hash(jti)))).scalar_one_or_none()
    if row is None:
        # Reuse or unknown token: theft detection — kill every session of that user.
        await db.execute(delete(RefreshToken).where(RefreshToken.user_id == user_id))
        await db.commit()
        raise UnauthorizedError("refresh token invalid")
    await db.delete(row)
    access, new_refresh = await issue_session(db, user_id)
    user = await db.get(User, user_id)
    if user is None:
        raise UnauthorizedError("user no longer exists")
    return user, access, new_refresh


async def revoke_session(db: AsyncSession, user_id: UUID, jti: str) -> None:
    """Revoke one session (logout); no-op if the jti is unknown."""
    row = (await db.execute(select(RefreshToken).where(RefreshToken.jti_hash == jti_hash(jti)))).scalar_one_or_none()
    if row is not None:
        await db.delete(row)
    await db.commit()
