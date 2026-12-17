# Project progress

Last updated: 2026-12-17  
Branch: phase1  
Milestone: Dashboard homepage and production SEO foundations  
State: Seven records, animated dashboard homepage, search-intent metadata and reader questions. Production launch not approved.  
Done: 4 | In progress: 2 | Pending: 2

## Verified
- Standalone Astro site; frozen dependencies, 20-file Astro check, static build and navigation tests.
- GitHub Pages preview previously deployed successfully (workflow run 49987020427, attempt 2); homepage and desktop navigation visually verified in browser at https://sanket3dx.github.io/the_human_protocol/.
- Five owner-approved, source-backed articles: two professions, three documented anomalies, 13 distinct references. Source provenance, limitations, cross-links, search entries and sitemap entries validated by build and static tests.
- 14 generated HTML pages including 404, five record pages, and search; sitemap, robots and RSS generated. Draft templates remain excluded.
- First editorial batch CI and Pages deployment succeeded (runs 49989125063 and 49989125048); live homepage, software engineering and alignment experiment articles, and search verified.
- Owner requested an urgent human-resistance tone; revised home, manifesto, section introductions and all five dossiers while retaining the source registry, evidence, limitations, stable URLs and static architecture.
- Resistance revision CI and Pages deployment succeeded (runs 49990093170 and 49990093136); revised homepage and software engineering article visually verified.
- Owner explicitly approved publishing the two new source-backed Markdown essays on mass surveillance and corporate wealth concentration. With original reusable documentary photographs, 22 distinct editorial references total, source credits and article-specific social metadata, the seven-record publication build generates 16 pages and passes all seven static tests. Dark/red CSS treatment preserves the actual photographs.
- Preview noindex remains in place. Mobile/browser release-readiness checks and full public release remain pending.

## Next
- P1-005: Continue factual dataset expansion toward 50 records (7 of 50 approved for publication).
- P1-006: Policy/brand readiness.
- P1-007: Verify the latest preview deployment and complete visual release checks.
- P1-008: Owner approval for first indexed public release.

Run: `pnpm install --frozen-lockfile && pnpm dev`. Build: `pnpm check && pnpm build && pnpm test`. Output dist. Pages deployment status is tracked in GitHub Actions; no custom domain or indexed production release has been approved.

## SEO and homepage
- Owner approved replacing the old homepage with the animated dashboard and retiring the isolated dashboard preview route.
- Seven distinct query targets, 35 related search phrases and 28 source-backed reader questions are now included in article metadata/visible HTML; search matches question text. Article, CollectionPage, WebSite, Organization and BreadcrumbList schema, author attribution, favicon, responsive WebP and OG dimensions implemented.
- All builds default to noindex; GitHub Pages remains a public development preview. Cloudflare production indexing must be explicitly enabled at launch. No domain purchases or Search Console submissions yet.
- Manifesto updated to the new agenda: fear as a warning, freedom as the power to refuse, concentrated ownership, indirect economic servitude, and control disguised as convenience. The language distinguishes this warning from historical chattel slavery and keeps the resistance peaceful and evidence-led.
- Dashboard now exposes four agenda axes—Work, Privacy, Judgment and Ownership—with visible axis/evidence labels on the intelligence feed and article pages. Personal consequence blocks now read “What this means for you.”
- Added real source-backed visualizations: BLS occupation projections, Federal Reserve measured asset ownership, the QJE customer-support productivity study and CMA cloud-market concentration. Each chart includes its source and a scope/limitations note; no synthetic risk score is used.
