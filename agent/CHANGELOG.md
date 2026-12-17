# Changelog

## 2026-12-17 — Phase 1
- Owner-approved branch and static-only architecture; main retains prior work.
- Standalone Astro project, JSON/Markdown data, source and related-ID validation, public-only content projection and four detail/list templates.
- Common responsive original-brand shell, manifesto and methodology, static client-side search, accurate published counts, four optimized original images, sitemap and RSS, SEO and not-found route.
- Frozen dependencies, CI workflow and four static-output tests; all local checks passed. Temporary sourced fixtures verified generated pages and an unsourced publication failed the build. Removed all test records and rebuilt.
- Visual browser smoke blocked by missing Chromium executable; no production deployment or real editorial publication.

## 2026-12-17 — GitHub Pages
- Owner selected GitHub Actions Pages source. Added phase1-only Pages deployment workflow with least-privilege build/deploy permissions and scoped concurrency.
- Added runtime-independent path helper, configurable site origin/base, and public preview noindex. Local project-subpath build and 4 tests passed. Deployment result must be verified in GitHub Actions.
