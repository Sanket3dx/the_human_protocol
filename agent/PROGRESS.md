# Project progress

Last updated: 2026-12-13 UTC  
Current milestone: Phase 1 — Technical foundation  
State: In progress  
Done: 2 | In progress: 5 | Pending: 17

## Completed

- HP-001 — repository inspected; handoff workspace and initial project guidance created.

## Active

- HP-002 — local platform scaffold. Astro web shell, Go health API, PostgreSQL Compose configuration, environment example, Makefile, and initial OpenAPI contract created.
- HP-004 — initial evidence/content migration and sqlc contract added; database execution pending Docker availability and migration runner wiring.

## Verification

- Toolchain presence check: passed (`go`, `node`, `pnpm`, `docker` available).
- Go dependency resolution: passed; `go.mod` and `go.sum` generated.
- Go tests/build: passed (`go test ./...`, `go build ./...`).
- API process startup: passed; Gin registered `/healthz`, `/readyz`, and `/api/v1/dashboard` on port 8080.
- PostgreSQL migration: passed; local container running and 8 expected tables created.
- Repeatable migration script: passed; second run reports the migration is already applied.
- Windows command note: GNU Make is not installed; direct PowerShell verification was used.
- Go package verification: passed after modular refactor (`go test ./...`, `go build ./...`).
- HP-005 verification: passed; live API smoke test returned health `200`, readiness/database `ok`, dashboard count `0`, and an empty published-content list.
- sqlc generation: passed with pinned sqlc `v1.28.0`; generated query package under `backend/internal/platform/db`.
- UI verification: passed; `astro check` reports 0 errors/warnings/hints and static build completed one page.
- UI extraction: passed; homepage split into reusable Astro components and shared homepage data.
- Dashboard direction: added dense command-center composition with transmission rows, right rail, profession search, and evidence-status empty states; reference artwork remains inspiration only.
- Hero visual: original cinematic artwork generated and saved at `apps/web/public/images/command-center-hero.png`; hero now uses a full-bleed image layer with readable gradient overlay.
- Manifesto: added `/manifesto` page with six principles and linked it from the sidebar and hero.
- Anomaly Archive: added schema fields, generated list/detail queries, API endpoints, and public empty-state page; API smoke returned `200` with zero published cases and `404` for a missing slug.
- Editorial workflow: development-only draft creation and review transitions run transactionally; a clearly labeled local record was created and left unpublished.
- SEO foundation: shared public layout now emits canonical, description, robots, Open Graph, Twitter, and JSON-LD metadata; robots.txt and sitemap.xml are generated.
- Public page imagery: added dedicated original artwork for the Manifesto and Anomaly Archives; BaseLayout now uses page-specific social images.
- Homepage refinement: added live-signal/established context, meaningful metric notes, and a compact Power & Wealth concentration panel linked to the Manifesto.
- Responsive pass: added tablet/mobile reflow rules, small-screen typography and controls, horizontal-overflow protection, and compact transmission/search/panel layouts.
- Sticky header/search: added persistent branded top header, live signal/established status, responsive search form, and noindex `/search` landing route.
- Navigation refinement: removed the full-height sidebar from the rendered homepage; all six primary destinations now live in a sticky, horizontally scrollable header with responsive search and status controls.
- UI verification: passed; `astro check` reports 0 errors/warnings/hints and static build completed all public routes.
- Shared navigation: moved the sticky header into `BaseLayout`, so the homepage, Manifesto, Anomaly Archives, and future public pages receive the same navigation automatically.
- Public-page convention: documented `BaseLayout` as the required shell for all future public Astro routes.
- Layout correction: made the shared header viewport-fixed with responsive body offset, and changed public page shells to use the full available width instead of centered narrow columns.
- Header cleanup: removed legacy per-page logo/back headers from Manifesto and Anomaly Archives to prevent duplicated navigation.
- First content route: added full-width `/transmissions` page with original hero artwork, evidence-first editorial framing, honest review-queue states, SEO metadata, and sitemap coverage.
- HTTP smoke request: not verified; local socket access was denied by the sandbox.
- Frontend dependency installation: packages downloaded, but pnpm workspace linking/checks are blocked by Windows symlink permissions in this environment.

## Next

- Resolve frontend workspace symlink permissions, then verify web check/build.
- Resolve frontend workspace symlink permissions, then verify web check/build.
- Finish HP-004 with typed query generation and integration tests.
- Extract reusable UI components and complete HP-003 design-system checks.
- Continue HP-003 with keyboard/focus review and design-token cleanup.
- Start the first editorial vertical slice: source/evidence record to reviewed anomaly page.
- Add auth/roles before exposing editorial routes outside development.
- Build user-facing anomaly and occupation pages with server-rendered content and route-specific metadata.
- Finish HP-007 with editorial fixtures, source links, and a published detail page.

## Blockers

- No blockers known. Repository is not currently initialized as a Git worktree.
