# The Human Protocol

The Human Protocol is an evidence-backed intelligence and community network about AI's consequences for humanity.

## Current status

The repository is at the local foundation stage. See [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) and [agent/PROGRESS.md](agent/PROGRESS.md).

## Prerequisites

- Go 1.27+
- Node.js 24+
- pnpm 11+
- Docker Desktop (for PostgreSQL)

## Local commands

```text
make bootstrap   install frontend dependencies
make db-up       start local PostgreSQL
make migrate     placeholder until migrations are added
make dev         start the Go API and Astro site separately
make lint        format/check Go and frontend configuration
make test        run available tests
make build       build the Go API and frontend
make check       run the available aggregate checks
```

The initial API listens on `http://localhost:8080`; the web app uses Astro's default development port `4321`; PostgreSQL is exposed locally on port `55432`.

On Windows without GNU Make, run the database commands directly:

```powershell
docker compose up -d postgres
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate.ps1
```
