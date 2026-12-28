import re
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    email: EmailStr = Field(max_length=255)
    username: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def _strong_password(cls, value: str) -> str:
        if not re.search(r"[A-Z]", value):
            raise ValueError("must contain at least one uppercase letter")
        if not re.search(r"\d", value):
            raise ValueError("must contain at least one number")
        if not re.search(r"[^A-Za-z0-9]", value):
            raise ValueError("must contain at least one special character")
        return value


class LoginRequest(BaseModel):
    email: EmailStr = Field(max_length=255)
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    username: str
    email: str
    role: str
