from fastapi import FastAPI

from .errors import AppError, handle_app_error
from .users.router import router as users_router


def create_app() -> FastAPI:
    app = FastAPI(title="Ecommerce API")
    app.add_exception_handler(AppError, handle_app_error)
    app.include_router(users_router)
    return app


app = create_app()
