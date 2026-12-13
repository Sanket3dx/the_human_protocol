# Decisions

## D-001 — Use pnpm workspace for the web application

- Date: 2026-12-13 UTC
- Context: The technical specification recommends pnpm and an Astro/React web application.
- Choice: Use a root pnpm workspace with `apps/web` as the first package.
- Alternatives: npm workspaces; separate frontend repository.
- Tradeoffs: One lockfile and consistent scripts, with a small amount of workspace configuration.
- Status: provisional; confirm after dependency installation.
- Owner approval needed: no for local scaffolding.

## D-002 — Start with static Astro output

- Date: 2026-12-13 UTC
- Context: The initial homepage is public and content is not yet connected to the API.
- Choice: Use static Astro output for the first shell; move to hybrid SSR when published content and caching requirements are implemented.
- Alternatives: Start with Astro SSR immediately.
- Tradeoffs: Faster local foundation, but later integration must select and document the deployment adapter and same-origin API routing.
- Status: provisional.
- Owner approval needed: no for local scaffolding.
