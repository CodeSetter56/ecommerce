
# AGENTS.md

## Project Instructions
- Follow the global rules in `rules.md`.
- Read `PROJECT.md` only for project scope, tasks and decisions.
- Never read the entire repository just to understand a task.
- Start with the relevant file(s), then inspect only directly related dependencies, usages and tests.
- Do not explore unrelated modules or files.
- Before editing, briefly state your understanding of the task and the files likely to be affected.
- Treat PROJECT.md as the source of truth for project scope and progress.
- Do not implement future goals unless they are part of the current task.

## Architecture
- Use a modular monolith with feature-based organization.
- Keep routers thin; put business logic in services.
- Services should not depend on framework-specific request/response objects.
- Avoid unnecessary abstractions, layers and dependencies.
- Follow existing project conventions unless there is a good reason to change them.
- Use folders to group files with similar functionality and name them appropriatly.

## Code Quality
- Make the smallest change that solves the task.
- Don't refactor unrelated code.
- Add or update tests for changed behaviour.
- Run relevant tests and checks before declaring completion.
- Never claim something works without verifying it.

## Git Workflow
- Never work directly on `main`.
- Create a dedicated branch for every meaningful task.
- Use prefixes such as `feature/`, `fix/`, and `refactor/`.
- Keep each task's changes on its own branch.
- Review the diff and run relevant checks before committing.
- Commit completed work on its task branch.
- Never merge into `main` without my approval.
- Never force-push or rewrite history without approval.
- Never merge a branch with failing relevant tests.
- Delete merged task branches when no longer needed.
- main → feature/auth → implement → test → commit → review → merge into main.