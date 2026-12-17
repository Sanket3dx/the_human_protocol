# Project progress

Last updated: 2026-12-17 UTC  
Branch: phase1  
Milestone: Static foundation  
State: Foundation implemented; editorial and release work pending  
Done: 4 | In progress: 0 | Pending: 4

## Verified
- Standalone static Astro application; frozen dependency install, 18-file Astro check, build and 4 static-output tests pass.
- 9 HTML pages including 404 and search; sitemap, robots, RSS generated.
- Temporary local positive/negative build tests: four entity detail types, sources, related records, search, RSS, sitemap, and rejection of published unsourced record. Test records removed; final build has zero editorial records, no fake data.
- All static navigation and image targets resolve; 4 existing WebP hero images.
- Browser visual/console test blocked by missing Chromium executable; still required for release.

## Next
- P1-005: Collect and approve first factual records, then P1-006 policy/brand readiness.
- P1-007: Owner-authorized protected deployment preview, mobile browser checks and CI verification.
- P1-008: Owner approval for first public release.

Run: `pnpm install --frozen-lockfile && pnpm dev`. Build: `pnpm check && pnpm build && pnpm test`. Output dist. Production deployment has not occurred.
