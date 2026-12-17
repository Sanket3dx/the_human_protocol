# Decisions

## P1-D01 — Static first release (2026-12-17, owner approved)
Separate branch phase1; retain main including Go, PostgreSQL, editorial APIs and original design assets. Single Astro project; no runtime backend, accounts, forum, external storage or React. Tradeoff: content edits require rebuilds; acceptable for small data.

## P1-D02 — Git-backed editorial records (2026-12-17)
JSON for structured cases/professions; Markdown for briefings/analysis; stable IDs, validated source registry and related IDs. Only published records with review/publication dates and source links appear in output. Git retains review/correction history. Human editorial approval remains a release gate.
 
## P1-D03 — Static search and assets (2026-12-17)
Search filters a small pre-rendered record list locally; no search service. Reuse existing cinematic art, re-encode four PNGs as WebP. Cloudflare Pages configuration is documented but not deployed. No external analytics enabled.
