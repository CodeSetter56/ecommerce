# Agent Instructions

E-commerce app: React frontend + FastAPI backend on PostgreSQL. This file is the source of truth for structure, conventions and definition-of-done. Follow it exactly; if you must deviate, update this file in the same change.

## Stack (fixed — do not swap without asking)

- Backend: Python 3.12+, FastAPI, SQLAlchemy 2.x async, Alembic, Pydantic v2
- Auth: JSON-body login (`{email, password}`), JWT access tokens (PyJWT), bcrypt passwords, httpOnly cookies
- Database: PostgreSQL 16 via asyncpg; docker-compose for local dev
- Frontend: Next.js App Router (Next 16) + React 19 + TypeScript strict; Tailwind v4 + shadcn/ui; TanStack Query (+ Context for cart); next-themes for dark/light
- Tests: pytest + httpx (backend), Vitest + React Testing Library (frontend)

## Layout

```text
ecommerce/
├── backend/
│   ├── alembic/                  # env.py + versions/
│   ├── alembic.ini
│   ├── src/backend/              # uv-managed package (project name = "backend")
│   │   ├── main.py               # create_app(): mounts feature routers, registers global error handler
│   │   ├── models.py             # ALL ORM tables: User, Product, Order, OrderItem, RefreshToken
│   │   ├── errors.py             # AppError hierarchy — the only place status codes live
│   │   ├── deps.py               # get_db, get_current_user (access-token cookie), require_admin
│   │   ├── pagination.py         # PageParams + Paged[T] {items, total} — every list endpoint paged
│   │   ├── core/
│   │   │   ├── config.py         # pydantic-settings loaded from .env
│   │   │   └── security.py       # bcrypt hash/verify, create/decode access+refresh JWTs
│   │   └── features/             # one dir per feature: schema/service/controller/routes
│   │       ├── auth/             # register, login, refresh (rotation), logout
│   │       ├── user/             # GET /users/me
│   │       ├── product/          # public read; admin write
│   │       └── order/            # checkout → pending; admin status transitions
│   ├── seed.py                   # sample users + products (dev/tests); no admin — promote a user manually in DB
│   ├── tests/                    # mirrors features/: conftest + test_*.py per feature
│   └── pyproject.toml            # deps, ruff, pytest config (uv-managed)
├── frontend/                     # Next.js App Router app; built after backend is green
│   ├── src/app/                  # routes: server pages (storefront), client pages (auth/cart/admin)
│   │   ├── page.tsx              # home catalog — Server Component, SSG/ISR
│   │   ├── products/[id]/        # product detail — Server Component, per-product metadata
│   │   ├── login/ register/      # auth forms — Client Components
│   │   ├── cart/ checkout/       # client pages; checkout → POST /orders
│   │   ├── orders/me/            # buyer's order list (client)
│   │   └── admin/                # dashboard, products/new, orders/[id] status editor (admin-gated)
│   ├── src/api/                  # typed client + types.ts mirroring backend schemas
│   ├── src/lib/                  # server-side fetch helpers ('use cache') + formatCents
│   ├── src/cart/ src/auth/       # context providers: cart (localStorage), auth (/users/me)
│   └── src/components/           # presentational components (+ ui/ shadcn primitives)
└── docker-compose.yml            # postgres:16 on localhost:5432
```

Feature dir contract — every feature has exactly these four files:

- `schema.py`: pydantic request/response types only.
- `service.py`: business logic + transactions; receives `(db: AsyncSession)` first arg; raises typed errors from `errors.py`; never touches HTTP concepts.
- `controller.py`: plain async handler functions calling services (no FastAPI decorators); testable without HTTP.
- `routes.py`: APIRouter + endpoint declarations only; each endpoint delegates to a controller.

## Dataflow — quick reference

- Request path (dev): browser → `next.config` rewrite strips the `/api` prefix → backend at root (`http://localhost:8000/auth/...`) → feature `routes.py` → `controller.py` → `service.py` → DB. Server pages fetch directly via `'use cache'` helpers in `src/lib/`; client components go through the typed client in `src/api/client.ts`.
- Auth flow: login/register set httpOnly cookies (access 2 min at path `/`, refresh 1 day limited to `/api/auth/`) → every request carries the access cookie → `get_current_user` decodes it and loads the user from DB. Refresh rotates at `/api/auth/refresh`; replaying a rotated token revokes all of that user's sessions.
- Checkout flow: cart (localStorage context) → POST /orders with product ids + qtys → service re-prices from DB, decrements stock atomically (409 if insufficient), creates `pending` order + item snapshots → admin approves → `paid`. Cancel from `pending` restores stock.
- Pagination: every list endpoint takes `page` (1-based, default 1) + `limit` (default 20, max 100) and returns `{items, total}`. `/products` also accepts optional `q` (name search) + `stock` ("in"/"out"). Ordering: users by username, products by id, orders newest first with stable ID tie-breaker. Frontend client exposes paged methods + `fetchAllPages` (loops limit=100 until total); page+limit go in TanStack Query keys so each page caches independently.
- Error shape (all failures): `{"detail": "...", "code": "..."}` — codes: `not_found`, `unauthorized`, `forbidden`, `conflict`, `insufficient_stock`, `validation_error` (422), `http_error`, `internal_error`.

## Domain model

- `User`: id, email (unique), password_hash, role (`buyer` | `admin`). Register always creates buyers; no admin creation in code — for dev, promote one seeded user to `admin` by editing role directly in Postgres.
- `Product`: id, name, description, price_cents, stock_qty. Admin-managed.
- `Order` + `OrderItem`: order has user_id, status (`pending → paid → shipped → delivered`, cancel allowed from `pending`), total_cents; items snapshot product_id, qty, unit_price_cents at purchase time.
- Checkout creates a `pending` order: server re-prices from DB and decrements stock atomically (insufficient stock → 409). Cancelling restores stock. Admin approval moves it to `paid`.
- Money is integer cents everywhere. No floats for money or quantities.

## Auth & security

- Login = JSON body `{email, password}`. Tokens are delivered as httpOnly cookies: `access_token` (path `/`) and `refresh_token` (path-limited to `/api/auth/`).
- Access token: stateless JWT, 2 min. Refresh token: 1-day JWT whose jti hash is stored in `RefreshToken`; rotated on every refresh. Presenting a used or unknown refresh token revokes ALL of that user's sessions and returns 401 (theft detection). Logout revokes the current session and clears both cookies.
- `get_current_user` decodes the access cookie, verifies type/expiry, loads the user from DB each request. `require_admin` checks role.

## Error handling

- Services raise typed errors from the `AppError` hierarchy in `errors.py` (`NotFoundError`, `UnauthorizedError`, `ForbiddenError`, `ConflictError`, `InsufficientStockError`...). Status codes are defined only there — never in services, controllers or routes.
- One global handler registered in `main.py` maps: AppError → its status, FastAPI `HTTPException` → passthrough (allowed for trivial route-level cases), `RequestValidationError` → 422, anything else → 500 (logged, no internals leaked). Uniform body: `{"detail": "...", "code": "..."}`.

## Testing — definition of done

A change is done when all of these pass on a clean checkout:

- `pytest -q` green (backend), including:
  - Every endpoint tested: happy path, unauthenticated (401), forbidden (403 for buyer on admin routes), validation errors (422).
  - Auth tests: register/login set cookies; refresh rotation issues a new pair and kills the old refresh token; reusing a rotated token → 401 AND all of that user's sessions revoked; logout revokes.
  - Full flow test: seed → buyer login → checkout `pending` (stock decremented, total correct) → admin approves → `paid`; low-stock double-spend rejected with 409; invalid status transition → 409; deleting a product that has orders → 409.
  - Service unit tests for pricing/stock invariants and order transition rules without the HTTP layer.
- `npm test` green (frontend phase): login form + protected-route redirect, cart add/remove/totals, checkout submit.
- `npm run build` clean (type-check) and `ruff check .` clean.

Test infra: conftest creates a dedicated Postgres DB (`ecommerce_test`) per session, runs `alembic upgrade head`, yields an async client; tables truncated between tests (function scope). No SQLite fallback — tests must run against real Postgres.

## Commands

```bash
# Infra (once)
docker compose up -d postgres        # then create ecommerce + ecommerce_test DBs

# Backend (from backend/)
uv sync                               # install deps
uv run alembic upgrade head           # apply migrations
uv run python seed.py                 # sample users + products (dev)
uv run backend                        # dev server :8000, docs at /docs
uv run pytest -q                      # full suite against ecommerce_test
uv run ruff check . && uv run ruff format .

# Frontend (from frontend/) — after backend is green
npm install
npm run dev                           # Next.js :3000, rewrites /api/* → backend at root (http://localhost:8000/auth/...)
npm test                              # Vitest + RTL
npm run build                         # type-check + production bundle
```

## Conventions

- All URLs/secrets live in `.env` (gitignored); `.env.example` is committed with placeholders. No hardcoded config values.
- Python: ruff for lint+format; type hints on all public functions; no `Any` where a real type exists.
- TS: strict mode, no `any`; API types mirror backend schemas (hand-written in `src/api/types.ts`).
- Frontend: App Router — public storefront pages are Server Components (SSG/ISR, per-page metadata); interactive/auth/admin pages are Client Components with hooks. Features own state and API calls (TanStack Query); components stay presentational. All server data goes through the typed client in `src/api/`. `next.config` rewrites `/api/*` → backend at root (`http://localhost:8000/auth/...`); backend also enables CORS for split production deploys. Dark/light mode via CSS variables in `globals.css` (light block + `.dark` block) with a next-themes toggle — recoloring = editing one block.
- Commits: one concern per commit; model + migration + tests land together.
- Keep files under 200 lines; split before you hit it.
