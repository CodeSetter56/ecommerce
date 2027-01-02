from fastapi import APIRouter, Cookie, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from backend.deps import get_current_user, get_db
from backend.models import User
from backend.pagination import Mutated

from . import controller
from .schema import LoginRequest, RegisterRequest, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=Mutated[UserOut])
async def register(response: Response, body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    return await controller.register(db=db, body=body, response=response)


@router.post("/login", response_model=Mutated[UserOut])
async def login(response: Response, body: LoginRequest, db: AsyncSession = Depends(get_db)):
    return await controller.login(db=db, email=body.email, password=body.password, response=response)


@router.post("/refresh", response_model=Mutated[UserOut])
async def refresh(response: Response, refresh_token: str | None = Cookie(None), db: AsyncSession = Depends(get_db)):
    return await controller.refresh(db=db, token=refresh_token, response=response)


@router.post("/logout", response_model=Mutated[None])
async def logout(
    response: Response,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    refresh_token: str | None = Cookie(None),
):
    return await controller.logout(db=db, response=response, user_id=user.id, refresh_token=refresh_token)
