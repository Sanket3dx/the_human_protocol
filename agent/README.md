# Agent workspace

These files are the factual handoff record for implementation work. Read them before starting. Select a dependency-ready task from `TODO.md`, move it to `IN_PROGRESS.md`, run applicable checks, then record verified completion in `DONE.md` and update `PROGRESS.md` and `CHANGELOG.md`.

Never mark work done from appearance alone. Record exact commands and results. Keep secrets, private user data, and hidden reasoning out of this directory.

## Public page rule

Every public Astro page must render through `apps/web/src/layouts/BaseLayout.astro`. It is the single source of truth for SEO metadata and the sticky six-link navigation header. Page files should provide page content and page-specific imagery; they should not recreate the global header or navigation.
