# Project progress

Last updated: 2026-12-17  
Branch: phase1  
Milestone: Resistance editorial identity and first five dossiers  
State: Static foundation and first five approved records deployed; owner-approved resistance framing revised for the preview. Broader editorial and release work pending  
Done: 4 | In progress: 2 | Pending: 2

## Verified
- Standalone Astro site; frozen dependencies, 19-file Astro check, static build and navigation tests.
- GitHub Pages preview previously deployed successfully (workflow run 49987020427, attempt 2); homepage and desktop navigation visually verified in browser at https://sanket3dx.github.io/the_human_protocol/.
- Five owner-approved, source-backed articles: two professions, three documented anomalies, 13 distinct references. Source provenance, limitations, cross-links, search entries and sitemap entries validated by build and static tests.
- 14 generated HTML pages including 404, five record pages, and search; sitemap, robots and RSS generated. Draft templates remain excluded.
- First editorial batch CI and Pages deployment succeeded (runs 49989125063 and 49989125048); live homepage, software engineering and alignment experiment articles, and search verified.
- Owner requested an urgent human-resistance tone; revised home, manifesto, section introductions and all five dossiers while retaining the source registry, evidence, limitations, stable URLs and static architecture.
- Preview noindex remains in place. Mobile/browser release-readiness checks and full public release remain pending.

## Next
- P1-005: Continue factual dataset expansion toward 50 records (5 of 50 published with owner approval).
- P1-006: Policy/brand readiness.
- P1-007: Verify the latest preview deployment and complete visual release checks.
- P1-008: Owner approval for first indexed public release.

Run: `pnpm install --frozen-lockfile && pnpm dev`. Build: `pnpm check && pnpm build && pnpm test`. Output dist. Pages deployment status is tracked in GitHub Actions; no custom domain or indexed production release has been approved.
