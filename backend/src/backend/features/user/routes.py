from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from backend.deps import get_current_user, get_db, require_admin
from backend.models import User

from . import controller
from .schema import UserOut

router = APIRouter(prefix="/users", tags=["user"])


@router.get("", response_model=list[UserOut])
async def list_users(admin: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    return await controller.list_users(db=db)


@router.get("/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await controller.me(db=db, user_id=user.id)
