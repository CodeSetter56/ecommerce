from fastapi import Request
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session


class AppError(Exception):
    status_code = 500
    code = "internal_error"

    def __init__(self, message: str = "An unexpected error occurred") -> None:
        self.message = message
        super().__init__(message)


class NotFoundError(AppError):
    status_code = 404
    code = "not_found"

    def __init__(self, resource: str) -> None:
        super().__init__(f"{resource} not found")


class ConflictError(AppError):
    status_code = 409
    code = "conflict"

    def __init__(self, message: str = "A record with that value already exists") -> None:
        super().__init__(message)


def get_or_404(session: Session, model, id: int):
    instance = session.get(model, id)
    if instance is None:
        raise NotFoundError(model.__name__)
    return instance


async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": {"code": exc.code, "message": exc.message}},
    )
