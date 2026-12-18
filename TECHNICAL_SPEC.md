# Phase 1 — static architecture

The owner approved a separate `phase1` branch and a much smaller first release on 2026-12-17. The full long-term architecture and earlier progress are retained on `main`. This specification supersedes the earlier SSR, Go, PostgreSQL, community and multi-service implementation plan for this branch only.

## Architecture

A single pinned Astro 5 application, TypeScript, CSS, local WebP assets. Static HTML with minimal browser JavaScript for search. Build-time content collections generate all public entity detail pages. GitHub Pages is the development preview host; Cloudflare Pages on the owner-purchased domain is planned for the eventual public launch; the deployment workflow reads the origin and base path from configure-pages and sets PUBLIC_PREVIEW=true for noindex metadata. Domain-root builds remain supported; all builds default to noindex until explicitly configured with PUBLIC_PREVIEW=false for an approved production release. The site needs only a static web host. No external database, API calls, React runtime, paid services, or backend process. Git is the canonical content store and review/correction history.

## URLs

- `/` — command center
- `/transmissions/`, `/transmissions/{slug}/` — the single long-form editorial stream; cross-topic essays live here
- `/professions/`, `/professions/{slug}/` — occupation statistics and source records
- `/anomalies/`, `/anomalies/{slug}/` — documented anomaly statistics and source records
- `/power-and-wealth/` — ownership and infrastructure statistics; legacy essay URLs redirect to Transmissions
- `/force-and-autonomy/` — force and human-control statistics; legacy essay URLs redirect to Transmissions
- `/signals-and-conspiracies/` — evidence-graded signal board; documented patterns, interpretations and open questions
- `/manifesto/`, `/methodology/` — editorial foundations
- `/search/` — static page with client-side filtering (noindex)
- `/sitemap.xml`, `/robots.txt`, `/rss.xml` — discovery
- `/404.html` — static host error page

Trailing slashes are canonical for pages; sitemap and links use the same convention. Old proposed occupations/intelligence paths have static host redirect rules. Pages share BaseLayout for navigation, SEO, footer and accessibility. Search works by filtering the published HTML list, without network requests. Static output is tested for working local links and draft exclusion.

## Data model and author workflow

Every record has a globally unique permanent `recordId` (ANM/PRO/TRN/PWR/FOR prefixes), section-local stable lowercase `slug`, title, summary, status, optional ISO dates, tags, limits/uncertainties, source IDs, related record IDs. Published editorial records also require SEO title/description, a distinct primary keyword, related phrases, and source-backed reader questions. Questions are rendered in ordinary visible HTML, not unsupported rich-result promises. JSON records have type-specific fields. Markdown articles carry these fields in frontmatter and the narrative in the body. Markdown narratives are surfaced through Transmissions. Dashboard sections are independent JSON datasets with their own title, description, `updatedAt`, status, metrics, optional charts and tables, and source IDs; they do not call `getPublished()` and do not need an article to exist. Signals are a separate source-linked data file and must declare their evidence grade. Read the schemas and draft templates for examples.

Dashboard dataset example:

```json
{
  "section": "power-and-wealth",
  "title": "Ownership concentration at a glance",
  "updatedAt": "2026-12-18",
  "status": "Latest reviewed snapshot",
  "metrics": [{"label": "Example", "value": "88%", "detail": "Scoped fact", "scope": "Country · year", "sourceIds": ["source-id"]}]
}
```

Source registry entries:

```json
{
  "id": "publisher-document-id",
  "title": "Original document title",
  "publisher": "Publisher name",
  "url": "https://example.org/original-document",
  "accessedAt": "2026-12-17",
  "publishedAt": "2026-12-01"
}
```

Use real, checked sources only. Dates shown are illustrative, not facts. Source IDs must be unique, URLs HTTP(S), and titles/publishers nonempty.

1. Copy a template into a new file matching its stable slug. Assign a unique ID. Leave status `draft` while gathering evidence.
2. Review primary sources, context, limitations and independent summaries. Save source registry entries and reference them by ID. Related public IDs point to other published records.
3. Set `in_review` while awaiting human approval. Drafts, in-review and withdrawn content are excluded from all public pages, search, counts, sitemap and RSS. Do not commit secrets or private research to this public repository.
4. Only after owner-authorized human review, set `published`, `reviewedAt`, `publishedAt` and substantive limitations. Build validation rejects missing review dates, sources, invalid relationships, duplicate IDs/URLs, incorrect date order, and empty required type-specific fields.
5. Corrections update the content and `updatedAt`; retain a clear correction note in the body/details and Git history. Withdrawal changes the status to `withdrawn`; remove incoming public links to it before building. No fake metrics or claims.

Editorial voice: owner-approved, urgent and human-centered resistance framing. Lead with human consequences or open questions, then distinguish documented evidence from hypothetical risks and opinions. The optional `humanStakes` field adds a clearly labeled interpretation; it must not invent evidence, threat levels, job-loss figures, or imply inevitability. Keep resistance peaceful, civic, and nonviolent.

For profession evidence, distinguish AI task capability, exposure, measured employment change, and verified displacement. For anomalies, identify evidence type, environment, observed behavior, alternative explanations and scope. For analysis, distinguish observed evidence from interpretation, forecasts and scenarios.

## Phase 1 release limits

Curate the first evidence-backed records; provisional targets are 20 professions, 15 anomalies, 10 briefings, 5 analyses, subject to available evidence and approval. Fewer strong records beat thin autogenerated pages. Do not activate accounts, community, ads, analytics, scheduled gatherers, admin tools, SSR or external database until justified.

## Build and launch gates

Use `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm build`, `pnpm test`. The check workflow verifies the root build; the separate deploy-pages workflow builds, tests and publishes the Pages preview on phase1 pushes. Before production launch, approve reviewed content, corrections/contact/privacy policies, complete brand and domain checks, verify mobile and browser behavior, and confirm the hosting project and preview index controls. No production deployment or DNS change without owner approval.
