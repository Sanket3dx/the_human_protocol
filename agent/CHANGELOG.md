# Changelog

## 2026-12-13

- Initialized project guidance and persistent agent workspace.
- Added first Astro landing shell, Go health API, PostgreSQL Compose service, environment example, Makefile, and OpenAPI starter.
- Generated Go dependency lock data; verified Go tests/build; disabled Gin's unsafe default trusted-proxy configuration.
- Added the first evidence/content migration and sqlc configuration for the editorial vertical slice.
- Started PostgreSQL locally, applied the initial migration, and verified 8 public tables.
- Refactored API foundation into config, database, HTTP utility, and intelligence packages; kept `cmd/server/main.go` as composition only.
- Completed HP-005 with handler tests, generated sqlc query code, live PostgreSQL readiness, and endpoint smoke verification.
- Added the responsive Command Center UI shell with honest empty-state metrics, transmissions, field-intelligence cards, and community readiness messaging; Astro check/build pass.
- Extracted homepage into reusable Astro components and centralized homepage data under `apps/web/src/data/home.ts`.
- Adjusted the Command Center toward the supplied dashboard reference: dense panels, right-side observatory rail, transmission list, profession search, and non-fabricated empty states.
- Added original generated hero artwork at `apps/web/public/images/command-center-hero.png` and integrated it into the Command Center hero.
- Added the initial `/manifesto` page with human autonomy, evidence, peaceful civic action, uncertainty, economic dignity, and independence principles.
- Expanded the Manifesto with an explicit wealth-concentration risk principle covering AI, robotics, reduced dependence on human labor, and the resulting financial and political gap.
- Started HP-007: added anomaly schema migration, generated sqlc queries, public API list/detail routes, and the `/anomalies` public empty state.
- Started HP-006: added development-only transactional draft creation, evidence review transition, publish guard, and public anomaly API contract entries.
- Added SEO-first `BaseLayout`, canonical/social/structured metadata, `robots.txt`, and `sitemap.xml` for public routes.
- Added dedicated original artwork for Manifesto and Anomaly Archives pages and integrated each image into page content and social metadata.
- Refined the Command Center homepage hierarchy with top-bar status context, intentional metric empty states, and a Power & Wealth concentration panel.
- Added responsive behavior for desktop, tablet, and mobile homepage layouts, including small-screen hero, navigation, metrics, transmission, search, and panel adjustments.
- Restored normal vertical scrolling on desktop while retaining horizontal-overflow protection.
- Added sticky branded top header with logo, live status, join action, and responsive network search route.
- Replaced the space-heavy homepage sidebar with a sticky full-width navigation bar containing all six primary destinations, responsive horizontal overflow, search, and live status.
- Promoted the sticky navigation into the shared SEO layout so it appears consistently across every public page.
- Documented `BaseLayout` as the required shared shell for future public pages.
- Corrected global layout: header now stays fixed while content scrolls, and public pages use full-width shells with responsive side padding.
- Removed duplicate page-level headers so the shared navigation is the only global header.
- Added the first user-facing content route at `/transmissions`, with dedicated artwork, evidence-aware transmission cards, SEO metadata, active navigation state, and sitemap inclusion.
