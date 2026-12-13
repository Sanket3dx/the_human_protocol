# Active tasks

## HP-002 — Scaffold local platform

- Status: in progress
- Objective: Establish a minimal runnable Astro web shell, Go API, PostgreSQL local service definition, environment contract, and repeatable commands.
- Completed so far: Web landing shell, Go health/readiness/dashboard endpoints, Compose service, Makefile, OpenAPI starter, and environment example.
- Remaining: Verify the web check/build, add frontend lockfile if the workspace install can complete, and consider adding a local API test harness.
- Blocker: pnpm workspace symlink creation is denied by the current Windows sandbox; local API socket requests are also blocked by the sandbox.
- Next action: Continue with HP-004 database migrations while keeping frontend verification pending.

## HP-004 — Database and migrations

- Status: in progress
- Objective: Define the initial evidence-backed content model and a repeatable fresh-database migration path.
- Completed so far: Goose-compatible migration for sources, evidence, content, revisions, occupations, occupation claims, and anomalies; initial sqlc configuration and query.
- Remaining: Add integration tests and generate typed query code once sqlc tooling is selected and pinned.
- Blocker: None for local migration; frontend checks remain blocked by pnpm workspace symlink permissions.
- Next action: Select/pin sqlc tooling, generate query code, and add migration integration tests.

## HP-003 — Design system and layout

- Status: in progress
- Objective: Establish the responsive Command Center interface and visual system from the approved product direction.
- Completed so far: Dark/red intelligence dashboard shell, persistent desktop navigation, mobile navigation, hero, signal visual, metrics empty states, transmissions, field-intelligence cards, community panel, footer, responsive layouts, reduced-motion handling, and reusable component extraction.
- Verification: `ASTRO_TELEMETRY_DISABLED=1 node node_modules/astro/astro.js check` passed with 0 errors/warnings/hints across 15 files; static build passed.
- Remaining: Extract reusable Astro components, formalize design tokens, add keyboard/focus review, and replace text symbols with an original emblem asset when approved.
- Blocker: None.
- Next action: Review keyboard/focus states and formalize design tokens before adding content pages.

## HP-007 — Anomaly Archive

- Status: in progress
- Objective: Deliver a public anomaly list/detail experience backed by reviewed evidence and stable case records.
- Completed so far: Added anomaly date/model/impact fields, generated sqlc list/detail queries, API routes `/api/v1/anomalies` and `/api/v1/anomalies/{slug}`, and public `/anomalies` empty-state page.
- Verification: Backend tests/build passed; live API returned an empty published list with `200` and missing slug with `404`; Astro check/build passed with 3 generated pages.
- Remaining: Add editorial create/review/publish workflow, source/evidence joins in the detail response, and one owner-reviewed case before publishing.
- Blocker: No reviewed production case has been supplied or approved yet.
- Next action: Implement HP-006 workflow pieces needed to create and publish an anomaly without bypassing review.

## HP-006 — Content editorial workflow

- Status: in progress
- Objective: Enforce source-backed draft → review → publish transitions for editorial content.
- Completed so far: Development-only transactional draft creation, source/evidence/content/revision/anomaly records, review transition that marks linked evidence reviewed, publish guard, and safe conflict responses.
- Verification: `gofmt`, `go test ./...`, and `go build ./...` passed; live workflow returned `draft` then `in_review` for a clearly labeled local record that was not published.
- Remaining: Authentication/roles, correction and withdrawal transitions, audit records, source links in public detail responses, and admin UI.
- Blocker: Editorial routes are intentionally development-only until secure identity and authorization exist.
- Next action: Add correction/withdrawal state transitions and audit logging, then secure the workflow under HP-013.

