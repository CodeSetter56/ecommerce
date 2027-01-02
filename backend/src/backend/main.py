import logging

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.responses import JSONResponse

from backend.core.config import settings
from backend.deps import engine_dep, get_db
from backend.errors import AppError
from backend.features.auth.routes import router as auth_router
from backend.features.order.routes import router as order_router
from backend.features.product.routes import router as product_router
from backend.features.user.routes import router as user_router

logger = logging.getLogger("backend")


async def app_error_handler(request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail, "code": exc.code})


async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    detail = str(exc.detail)
    return JSONResponse(status_code=exc.status_code, content={"detail": detail, "code": "http_error"})


def _first_validation_detail(errors: list[dict]) -> str:
    if not errors:
        return "validation error"
    first = errors[0]
    loc = ".".join(str(part) for part in first.get("loc", ()) if str(part))
    msg = str(first.get("msg", ""))
    return f"{loc}: {msg}" if loc else msg


async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    detail = _first_validation_detail(exc.errors())
    return JSONResponse(status_code=422, content={"detail": detail, "code": "validation_error"})


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("unhandled exception on %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": "internal server error", "code": "internal_error"})


def create_app() -> FastAPI:
    application = FastAPI(title="E-commerce API", dependencies=[engine_dep])
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.add_exception_handler(AppError, app_error_handler)
    application.add_exception_handler(HTTPException, http_exception_handler)
    application.add_exception_handler(RequestValidationError, validation_error_handler)
    application.add_exception_handler(Exception, unhandled_exception_handler)

    @application.get("/")
    async def root() -> dict[str, str]:
        return {"message": "Hello from E-commerce API"}

    @application.get("/health")
    async def health(db: AsyncSession = Depends(get_db)) -> dict[str, str]:
        await db.execute(text("SELECT 1"))
        return {"status": "ok"}

    application.include_router(auth_router)
    application.include_router(user_router)
    application.include_router(product_router)
    application.include_router(order_router)

    return application


app = create_app()


def run() -> None:
    """Console entry point (`uv run backend`): start the dev server on :8000."""
    import uvicorn

    uvicorn.run("backend.main:app", reload=True)
