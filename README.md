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
make dev         start PostgreSQL, migrations, the Go API, and Astro together
make lint        format/check Go and frontend configuration
make test        run available tests
make build       build the Go API and frontend
make check       run the available aggregate checks
```

The initial API listens on `http://localhost:8080`; the web app uses Astro's default development port `4321`; PostgreSQL is exposed locally on port `55432`. Set `PUBLIC_API_BASE=http://localhost:8080` for frontend build-time API reads.

Start the complete local environment from one PowerShell command:

```powershell
npm run dev
```

This starts PostgreSQL, applies local migrations, and opens the API and web development servers in separate visible terminals. Close the launcher to stop the API and web processes.

To add one clearly labeled synthetic record for local UI/API verification:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/seed-development.ps1
```

This fixture is not real evidence and must never be used in production.

The platform foundation now includes identity tables for users, roles, sessions, and audit events. Authentication routes will be added only after the session and credential handling has been reviewed.

On Windows without GNU Make, run the database commands directly:

```powershell
docker compose up -d postgres
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/migrate.ps1
```
