from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import bcrypt
import jwt

from backend.core.config import settings
from backend.errors import UnauthorizedError

_ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def _utcnow() -> datetime:
    return datetime.now(UTC)


def create_access_token(user_id: UUID) -> str:
    now = _utcnow()
    payload = {
        "sub": str(user_id),
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=_ALGORITHM)


def create_refresh_token(user_id: UUID) -> tuple[str, str]:
    """Return (token, jti); the caller stores a hash of jti in RefreshToken."""
    now = _utcnow()
    payload = {
        "sub": str(user_id),
        "type": "refresh",
        "jti": uuid4().hex,
        "iat": now,
        "exp": now + timedelta(days=settings.refresh_token_days),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=_ALGORITHM), payload["jti"]


def _decode(token: str) -> dict[str, object]:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[_ALGORITHM])
    except jwt.PyJWTError as exc:
        raise UnauthorizedError("invalid token") from exc


def decode_access_token(token: str) -> UUID:
    """Return the user id; raises UnauthorizedError for missing/invalid/wrong-type tokens."""
    payload = _decode(token)
    if payload.get("type") != "access":
        raise UnauthorizedError("not an access token")
    return UUID(str(payload["sub"]))


def decode_refresh_token(token: str) -> tuple[UUID, str]:
    """Return (user_id, jti); raises UnauthorizedError for missing/invalid/wrong-type tokens."""
    payload = _decode(token)
    if payload.get("type") != "refresh":
        raise UnauthorizedError("not a refresh token")
    return UUID(str(payload["sub"])), str(payload["jti"])
