from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..errors import ConflictError, get_or_404
from .model import User
from .schemas import UserCreate, UserRead, UserUpdate


def create_user(session: Session, data: UserCreate) -> UserRead:
    user = User(**data.model_dump())
    session.add(user)
    _commit_or_conflict(session)
    return UserRead.model_validate(user)


def list_users(session: Session) -> list[UserRead]:
    users = session.query(User).order_by(User.id).all()
    return [UserRead.model_validate(u) for u in users]


def get_user(session: Session, user_id: int) -> UserRead:
    user = get_or_404(session, User, user_id)
    return UserRead.model_validate(user)


def update_user(session: Session, user_id: int, data: UserUpdate) -> UserRead:
    user = get_or_404(session, User, user_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    _commit_or_conflict(session)
    return UserRead.model_validate(user)


def delete_user(session: Session, user_id: int) -> None:
    user = get_or_404(session, User, user_id)
    session.delete(user)
    _commit_or_conflict(session)


def _commit_or_conflict(session: Session) -> None:
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise ConflictError()
