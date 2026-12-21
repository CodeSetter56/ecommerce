
# PROJECT

## Goal
Build a production-style e-commerce and order management backend as a learning and portfolio project.

The eventual goal is to have:
- Authentication, authorization and role-based access.
- Product management, cart and order management.
- Reliable inventory and concurrent order processing.
- Database optimization, caching and rate limiting.
- Background jobs and payment integration.
- Deployment, CI/CD, logging, monitoring and testing.
- An AI shopping assistant integrated through an MCP server.
- A recommendation system based on user's wishlist/order history, with the assistant acting as an interface to recommendations.
- An AI powered role-aware (customer, seller, admin) dashboard for displaying metadata.
- Object storage using an S3-compatible service.
- Deployment using free-tier hosting where available, with Nginx where appropriate.
- Load balancing, traffic simulation, and load testing with automated test users.

Use practical engineering practices throughout. Avoid implementing complexity before it is needed.

## Current Stack
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- SQLite
- Alembic
- Pytest
- Ruff

Use `uv` for Python dependency management and execution.
Use PostgreSQL or other infrastructure when the project requires it.

## Current Tasks

### In Progress
- [ ] Add current task here.

### Upcoming
- [ ] Step 1: items CRUD (`feature/items-crud`)

### Completed
- [x] Step 1: users CRUD (FastAPI + SQLAlchemy + SQLite, Alembic initial migration) — `feature/users-crud`

## Decisions
- Remote `origin` is `github.com:CodeSetter56/ecommerce.git`; task branches are pushed there, merges into `main` only with approval.
- All project code lives in the `backend/` folder, `uv init` style: package at `backend/src/app`, installed editable via hatchling.
- Errors are raised as domain exceptions and formatted by a single exception handler with generic messages; no per-endpoint try/except.
- Modular monolith with feature-based organization.
- Routers handle HTTP concerns; services handle business logic.
- No repository layer unless it becomes genuinely useful.
- Keep the database layer portable.
- Store secrets in environment variables.

## Development Principles
- Test every new feature and behaviour change.
- Track performance using measurable metrics and comparable test conditions.
- Recommend additional tools or libraries only when they solve a meaningful problem.
- Prefer genuinely free solutions; avoid paid dependencies and services.


## Notes
- Record only important discoveries, unresolved problems or information
  that will be useful in future tasks.
- Avoid documenting obvious implementation details.
 