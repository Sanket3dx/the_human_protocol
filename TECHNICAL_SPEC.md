# HumanProtocol.net — Engineering specification and agent handoff

**Status:** Initial implementation specification; no code implementation is asserted by this document.  
**Product source of truth:** `IDEA.md`  
**Domain:** `humanprotocol.net`  
**Architecture:** SEO-first hybrid rendering + Go modular monolith + PostgreSQL

## 1. Instructions to the development agent

Build a production-quality foundation incrementally. Read `IDEA.md` before implementation. Preserve the approved product identity and distinguish the MVP from future work. Do not generate fake production statistics, testimonials, members, activity or incident claims. Do not silently make major architecture or product changes.

Before modifying a repository, inspect its current state, existing files, branch, tooling and instructions. Reuse existing work where sound; do not overwrite unrelated changes. Create the `agent/` directory described below as the first repository task if it is missing. If this is a new repository, put both handoff documents at its root. If the owner supplies the approved homepage image, place it in `docs/design/` as a reference, not as the actual website or a factual source.

Work in small testable increments. Implement complete vertical slices, run relevant checks, document decisions and blockers, and leave the repository in a runnable state. Never claim a task is complete until the implementation and its applicable verification are recorded. Do not deploy publicly, make paid purchases, change DNS, publish real content, rotate secrets or perform destructive production operations without the owner's authorization.

## 2. Technology decisions

| Layer | Selection | Notes |
| --- | --- | --- |
| Web framework | Astro | Static pages and on-demand SSR; HTML content accessible without client JavaScript |
| Interactive UI | React + TypeScript | Islands for search, voting, forms, charts and tools; not an all-page SPA |
| CSS | Tailwind CSS + CSS custom properties | Original dark design system; minimal component dependencies |
| Motion | CSS, optional Motion | Lazy enhancements; reduced-motion support |
| Visualization | Apache ECharts, MapLibre GL JS | Defer until needed; provide accessible table/text alternatives |
| Backend | Go + Gin | Versioned JSON REST API; modular monolith |
| Persistence | PostgreSQL | Primary source of truth for content and community |
| DB access | pgx + sqlc | Typed queries and explicit transactions |
| Migrations | Goose | Versioned SQL migrations |
| Search | PostgreSQL full-text search, `pg_trgm` | GIN indexes and bounded queries; no external search cluster initially |
| Media | Cloudflare R2 | S3-compatible object storage; local filesystem or compatible emulator in development |
| Frontend delivery | Cloudflare Workers + Astro adapter | Hybrid rendering; static assets on CDN |
| Origin hosting | Small Linux VPS + Docker Compose | Go API, worker when required, PostgreSQL; HTTPS origin via reverse proxy or Cloudflare Tunnel |
| Identity | OIDC/OAuth + email verification, opaque server-side sessions | Secure cookies, no browser-stored auth tokens |
| Anti-abuse | Cloudflare Turnstile, WAF, API rate limits | Validate tokens server-side; not proof of human identity |
| CI/CD | GitHub Actions | Lint, test, build and controlled deployment |
| Observability | Structured logs, metrics, health endpoints | Start simple; add hosted monitoring only when justified |

Choose current stable compatible releases at scaffold time, verify official integration docs, pin dependency versions and commit lockfiles. Do not assume exact latest versions or free-tier quotas. Prefer npm workspaces or pnpm; default to pnpm and record the decision. Target WCAG 2.2 AA accessibility and usable mobile layouts.

Avoid Kubernetes, Kafka, Redis, Elasticsearch, microservices, graph databases, vector databases and paid LLM APIs for MVP. Introduce infrastructure only in response to measured requirements. Runtime generative AI is not a product dependency; automated discovery is allowed but factual editorial publication requires human review.

## 3. Architecture and request flow

```text
Browser ── HTTPS ── Cloudflare CDN/WAF ── humanprotocol.net
                         │
                         ├─ Astro Worker / static assets
                         │     └─ public SSR data fetches ──────┐
                         └─ /api/v1/* same-origin routing ─────┤
                                                               ▼
                                                      Go API origin
                                                       │         │
                                                       ▼         ▼
                                                   PostgreSQL   R2
                                                       ▲
                                                       │
                                              Go gatherer / worker
                                                       │
                                              RSS, public data, papers
```

Use same-origin browser API routes (Cloudflare path routing or an explicitly implemented Astro proxy) to keep cookies and CORS simple. Select the routing mechanism during integration and document it. Restrict direct origin access and use authenticated TLS or a secured tunnel. Never trust arbitrary forwarded client-IP headers; configure trusted proxies explicitly. The SSR server may use a separate private-origin URL or service credential; never expose it in frontend bundles. Prevent open proxying, strip untrusted forwarding headers, and preserve request IDs. Apply timeouts and response-size limits to upstream requests.

Use database transactions for related changes, unique constraints for invariants, and background tasks for slow network work. The API owns authorization and data integrity; Astro never accesses PostgreSQL directly. Use public cached read projections for anonymous content. Private, personalized and admin responses must be uncached. Do not cache responses carrying session cookies or user-specific data at the CDN. Public routes can be explicitly anonymous even for logged-in users, with identity shown via a separate private island.

## 4. Repository layout

```text
humanprotocol/
├── IDEA.md
├── TECHNICAL_SPEC.md
├── README.md
├── AGENTS.md                     # short pointer to agent workflow
├── agent/
│   ├── README.md                 # maintenance protocol
│   ├── PROGRESS.md               # current snapshot and next actions
│   ├── DONE.md                   # verified completed work
│   ├── IN_PROGRESS.md            # active tasks and blockers
│   ├── TODO.md                   # prioritized backlog
│   ├── DECISIONS.md              # architecture/product decisions
│   └── CHANGELOG.md              # chronological implementation log
├── apps/web/
│   ├── src/{pages,components,layouts,features,styles,lib}/
│   ├── public/
│   └── tests/
├── backend/
│   ├── cmd/{server,gatherer,worker}/
│   ├── internal/
│   │   ├── platform/             # config, database, HTTP, logging, storage
│   │   ├── identity/
│   │   ├── intelligence/
│   │   ├── anomaly/
│   │   ├── occupation/
│   │   ├── displacement/
│   │   ├── corporation/
│   │   ├── community/
│   │   ├── assessment/
│   │   ├── moderation/
│   │   ├── gatherer/
│   │   ├── notification/
│   │   ├── analytics/
│   │   └── administration/
│   ├── migrations/
│   ├── queries/
│   ├── sqlc.yaml
│   ├── go.mod
│   └── go.sum
├── datasets/                    # versioned curated seeds/import manifests
│   ├── occupations/
│   ├── anomalies/
│   ├── corporations/
│   └── milestones/
├── docs/
│   ├── design/
│   ├── api/openapi.yaml
│   ├── editorial/
│   └── operations/
├── infrastructure/{docker,cloudflare}/
├── .github/workflows/
├── .env.example
├── docker-compose.yml
├── Makefile
└── pnpm-workspace.yaml
```

Do not create empty module implementations solely to match the diagram. Add real modules as their phases begin. Keep Go domains independent; cross-domain interactions go through explicit services or interfaces, not circular package imports. Keep handlers thin, business rules in services, and query code in the persistence layer. Prefer simple composition over excessive abstractions.

## 5. Mandatory persistent agent workspace

The `agent/` folder is part of the repository and must be committed with feature work. It is not a place for secrets, customer data or hidden reasoning. It is a concise, factual handoff record that any development agent can read to resume work without guessing.

### 5.1 Required files

| File | Required content |
| --- | --- |
| `agent/README.md` | How to update all status files, task ID convention, verification rules, handoff process |
| `agent/PROGRESS.md` | Last update (UTC), current milestone, overall state, completed/active/pending counts derived from task files, recent changes, next tasks, blockers and how to run the app |
| `agent/DONE.md` | Task IDs, completed scope, changed paths, acceptance checks, test commands/results, limitations and commit reference if available |
| `agent/IN_PROGRESS.md` | Task IDs, objective, partial work, remaining steps, current blocker, owner/agent if known and immediate next action |
| `agent/TODO.md` | Ordered backlog with task ID, phase, priority, dependencies and acceptance criteria |
| `agent/DECISIONS.md` | Dated decision ID, context, choice, alternatives, tradeoffs, status and any owner approval needed |
| `agent/CHANGELOG.md` | Dated chronological log of implementation milestones, fixes and verification; not a substitute for Git |

Root `AGENTS.md` must instruct every agent to read `IDEA.md`, `TECHNICAL_SPEC.md` and the agent status files before work and update them before handoff. Keep any existing higher-priority repository guidance intact.

### 5.2 Status lifecycle and rules

1. Inspect the repository and read status files. Reconcile any discrepancies with actual source and tests.
2. Select a task from `TODO.md` whose dependencies are satisfied. Move its entry to `IN_PROGRESS.md` before implementation.
3. Work in bounded increments. Update active entries if scope, blockers or next actions change. If interrupted, leave enough detail to resume.
4. Run applicable verification (unit tests, integration tests, lint, builds, browser checks). Record actual commands and results; use `not run` or `failed` honestly and state why.
5. Only move a task to `DONE.md` when all its acceptance criteria are met. Partial completion stays in progress or is explicitly split into a new task. If blocked, mark it as blocked in progress and record the dependency.
6. Update `PROGRESS.md`, `DECISIONS.md` when appropriate, and `CHANGELOG.md`. Reconcile task counts and ensure no task appears in multiple status files. Include these changes in the same commit or change set as the implementation, if committing is authorized.
7. On handoff, state what changed, verification results, outstanding blockers, and the next task IDs. Never report guessed completion percentages or say a deployment succeeded if it was not performed.

Example active task (format only, not actual progress):

```markdown
## HP-010 — Command Center shell
- Phase: 1 / Foundation
- Status: in progress
- Started: YYYY-MM-DD (UTC)
- Depends on: HP-003
- Completed so far: navigation shell and responsive header
- Remaining: hero, keyboard navigation, mobile tests
- Files changed: apps/web/src/layouts/...
- Verification: pnpm build — not run yet
- Blockers: none
- Next action: implement hero using original licensed assets
```

Example progress snapshot for a truly new repository:

```markdown
# Project progress
Last updated: YYYY-MM-DD UTC
Current milestone: Foundation
State: Not started
Done: 0 | In progress: 0 | Pending: <count from TODO.md>
Verified: none
Blockers: repository and deployment configuration not yet inspected
Next: HP-001, HP-002
Run locally: not yet available; populate after scaffold is verified
```

Initialize counts and statuses from actual repository evidence, not these examples. Do not mark the entire spec as implemented just because the status files were created.

## 6. Implementation backlog and acceptance criteria

Use these task IDs to initialize `agent/TODO.md` and extend as needed. Priority P0 is a release gate; P1 is part of the initial release after its dependencies; P2 is post-MVP. Dependencies below are minimum prerequisites. Work may be split further with distinct IDs and traceability.

| ID | Priority | Task | Depends on | Acceptance criteria |
| --- | --- | --- | --- | --- |
| HP-001 | P0 | Inspect/init repository and agent workspace | — | Actual repository inventory, all status files, root agent guidance and documented next tasks |
| HP-002 | P0 | Scaffold local platform | 001 | Astro and Go run locally; Compose PostgreSQL; env validation; documented reproducible bootstrap |
| HP-003 | P0 | Design system and layout | 002 | Theme tokens, desktop/mobile navigation, responsive accessible components and original assets or placeholders |
| HP-004 | P0 | Database and migrations | 002 | Initial schemas migrate on fresh DB; typed queries; DB integration tests |
| HP-005 | P0 | API foundation | 004 | Health/readiness, config, request IDs, logging, error shape and OpenAPI documented |
| HP-006 | P0 | Content editorial workflow | 004,005 | Draft/review/publish/correct states, source links, role enforcement, audit trail |
| HP-007 | P0 | Anomaly Archive | 003,006 | Index/detail SSR, evidence classifications, dates, source links, tests |
| HP-008 | P0 | Occupation Index | 003,006 | Index/detail SSR, claims linked to studies, separate exposure/displacement, tests |
| HP-009 | P0 | Intelligence Briefings | 003,006 | Article list/detail, metadata, original sources and corrections |
| HP-010 | P0 | Command Center and manifesto | 003,007,008,009 | Approved visual direction, real published metrics or explicit empty states, working links |
| HP-011 | P0 | Search and cross-linking | 007,008,009 | Bounded indexed search; related entity links; accessible UI |
| HP-012 | P0 | SEO and discovery | 007,008,009,010,011 | Canonicals, correct status codes, sitemap, robots, metadata, RSS, validated structured data |
| HP-013 | P0 | Security and identity | 005 | OIDC/email verification, secure sessions, roles, CSRF, rate limits, Turnstile and auth tests |
| HP-014 | P1 | Resistance cards | 013,003 | Stable real member numbers, public-safe card, opt-in sharing, usable mobile profile |
| HP-015 | P0 | Moderation and community policy | 013 | Report queue, moderators, audit logs, rules and appeal contact before public posts |
| HP-016 | P1 | Underground forum | 015 | Threads/comments/votes, pagination, safe rendering, moderation enforcement and concurrency tests |
| HP-017 | P0 | Seed content and policies | 006,007,008,009 | Owner-reviewed evidence-backed content, privacy, editorial, corrections, methodology and contact pages |
| HP-018 | P1 | Data gatherer and review queue | 006 | Allowlisted source adapter(s), idempotent import, retry and deduplication, no auto-publication |
| HP-019 | P0 | CI, operational readiness and staging | 002,005,012,013,015 | CI green, staging smoke checks, health, backups/restore, monitoring and rollback documented |
| HP-020 | P0 | Public launch gate | 010,011,012,014,016,017,019 | Owner approval, real data, legal/brand review, moderation staffed, security and performance checks |
| HP-021 | P2 | Profession assessment and sharing | 008,012 | Explainable methodology, no unsupported predictions, accessible share cards |
| HP-022 | P2 | Workforce, timeline and corporations | 006,008 | Source-backed related entities and transparent measurement |
| HP-023 | P2 | Future simulator and impact map | 022 | Labeled hypothetical scenarios; map data coverage and accessibility |
| HP-024 | P2 | Newsletter, risk observatory and monetization | 020 | Consent, editorial methodology, disclosures and verified demand before expansion |

An internal read-only alpha may precede community completion, but must be clearly labeled and gated from public posting. No phase requires fake production content to demonstrate its UI.

## 7. UI engineering

Implement the approved palette and typography from `IDEA.md` as design tokens, including text, surface, border, semantic and focus colors. Check contrast rather than assuming palette combinations are accessible. Use semantic HTML, headings, descriptive links, keyboard navigation, visible focus, accessible forms and loading/empty/error states. Provide ordinary page links alongside the immersive dashboard.

Desktop: header with brand and network status, left navigation, main hero and feeds, evidence metrics, right rail, search and community preview. Mobile: compact header, accessible navigation drawer, content stacked by importance, no horizontal scrolling. Design for 320 px and above. Do not ship the entire mockup as a screenshot; build functional components. Use optimized responsive AVIF/WebP assets where supported, lazy-load noncritical media and use meaningful alt text. Reserve image dimensions; avoid autoplay or excessive motion. Core content must remain readable if scripts or external services fail.

Every counter is derived from published data with a defined scope, update time and link to its methodology. If data is unavailable show `Not yet available` or hide the panel. Do not ship fictional countdowns, threat labels or news headlines from the mockup as real. Development fixtures must be labeled, deterministic and excluded from public environments.

## 8. Data model and invariants

Design SQL migrations from the following logical model; exact column types may be refined and recorded. Use UUID primary keys for most entities; use a unique monotonic numeric sequence for public member and case numbers. Store UTC timestamps with `timestamptz`; use `date` and precision fields for partially known historical dates. Never infer unknown dates or model versions. All public entities have stable slugs or IDs and timestamps.

| Entity/table | Essential fields and relationships |
| --- | --- |
| users | id, private email or verified provider link, unique member_no, display_name, status, role, created_at, deleted_at |
| auth_identities / sessions | provider + subject unique; session token hash, expiry, revocation; user FK |
| sources | id, canonical_url, publisher, title, published_at, accessed_at, content_hash where lawful, license/access notes |
| evidence_records | id, source FK, evidence_type, excerpt or independent summary, context, limitations, review_state |
| content_items | id, content_type, unique type+slug, title, summary, status, version, event dates, publication date, reviewer, public update date |
| content_sources | content FK, source/evidence FK, relationship, citation label; unique link |
| content_revisions | content FK, revision number, immutable published version, correction reason, author/reviewer, timestamps |
| occupations | content FK unique, occupation taxonomy code/system, display name, region/scope, description |
| occupation_claims | occupation FK, evidence FK, task/claim type, estimate, unit, timeframe, geography, methodology, uncertainty |
| anomalies | content FK unique, stable case_no, category, environment, severity/impact if substantiated, observed behavior, context, explanation |
| corporations | content FK unique, legal/display name, website, region |
| ai_models | corporation FK if known, model name, version/release, source references |
| anomaly_models | anomaly FK, model FK, relationship, evidence FK |
| displacement_events | content FK, company FK if known, dates, location, count or range, attribution type, evidence FK |
| displacement_occupations | event FK, occupation FK, scope and evidence link |
| milestones | content FK, milestone type, model/corporation links, sources |
| entity_links | related content IDs, relation type, evidence where relevant; unique directed edge |
| threads / comments | user FK, category, title/body, parent thread/comment, status, dates, moderation state |
| thread_votes / comment_votes | user FK, target FK, value; unique user+target constraint, transactional update |
| reports / moderation_actions | reporter, target, reason, status, moderator, action, timestamps; audit and restricted access |
| audit_logs | actor, action, target, timestamp, minimal metadata; no secrets |
| import_jobs / import_candidates | source adapter, external stable key, canonical URL, hash, attempts, status, errors, timestamps |
| user_bookmarks / notification_preferences | user FK and target/preferences; defer until needed |

Use foreign keys, unique constraints, bounded strings where appropriate, check constraints, and indexes for slugs, publication state/date, foreign keys, thread activity, and search vectors. Prefer explicit typed relationships over unconstrained polymorphic foreign keys. For `entity_links`, both ends reference `content_items`; enforce appropriate relationship types in application logic. Use separately typed report targets or validated references with integrity guarantees.

Published content reads must only include approved, published revisions. Draft edits must not silently replace a published revision. Corrections create a new revision and visible correction note. Withdrawn pages return an appropriate status or a transparent withdrawal notice depending on context. Displacement figures distinguish documented AI attribution, company statements, independently substantiated findings, and unclear attribution; don't sum overlapping estimates as distinct job losses. Evidence quality and severity are independent dimensions. Store methodology and scope with quantitative claims.

Define deterministic seed/import keys from source namespace + external identifier, with normalized canonical URL/content hash as fallback. Rerunning an importer must not create duplicates or overwrite reviewed editorial work. Use database-enforced uniqueness and upsert only on importer-owned records. Do not ingest private user data or unlawfully copy restricted content.

## 9. REST API contract (initial)

Base path `/api/v1`. Document request/response schemas, auth, validation and errors in `docs/api/openapi.yaml` before expanding clients. The following endpoint groups are a proposed initial contract; refine with a recorded decision if necessary.

| Method/path | Access and purpose |
| --- | --- |
| GET `/healthz`, `/readyz` (origin) | Health, dependency readiness; no internal secrets |
| GET `/api/v1/dashboard` | Published metrics, recent items, scope/last update |
| GET `/api/v1/occupations`, `/occupations/{slug}` | Public list/detail |
| GET `/api/v1/anomalies`, `/anomalies/{slug}` | Public case list/detail |
| GET `/api/v1/intelligence`, `/intelligence/{slug}` | Public briefings |
| GET `/api/v1/search?q=...` | Public bounded search and filters |
| GET `/api/v1/auth/{provider}/start`, `/auth/{provider}/callback` | OIDC start/callback; state and PKCE |
| POST `/api/v1/auth/logout` | Authenticated session revocation |
| GET/PATCH `/api/v1/me` | Private profile/preferences |
| GET `/api/v1/humans/{memberNo}` | Opt-in public-safe profile/card metadata |
| GET/POST `/api/v1/threads` | Public published list / verified member creation |
| GET/PATCH/DELETE `/api/v1/threads/{id}` | Public read / owner or moderator authorized mutation |
| GET/POST `/api/v1/threads/{id}/comments` | Public approved comments / member posting |
| PATCH/DELETE `/api/v1/comments/{id}` | Owner or moderator authorized mutation |
| PUT/DELETE `/api/v1/threads/{id}/vote` | Idempotent authenticated vote set/remove |
| PUT/DELETE `/api/v1/comments/{id}/vote` | Idempotent authenticated vote set/remove |
| POST `/api/v1/reports` | Authenticated abuse or incident reports; throttled |
| `/api/v1/admin/*` | Role-gated drafts, evidence, review, corrections, moderation and imports |

Use cursor pagination with stable sort keys for large or changing lists (default 20, max 100). Validate sort/filter allowlists and query lengths. Use a consistent JSON error format containing safe code, message, request_id and optional field errors. Return accurate HTTP statuses (400, 401, 403, 404, 409, 422, 429, 5xx as appropriate). Never expose SQL errors, secrets or stack traces to clients. Use explicit authorization at every protected object operation. For vote counts, derive from unique vote records or transactional counters and test concurrent changes. Use idempotency where retries can duplicate mutations.

## 10. Data discovery and publishing

```text
Approved source list → fetch → normalize → deduplicate → candidate
         → editorial review → approved revision → publish → cache refresh
```

Start with curated human-reviewed content; automation comes after the editorial workflow. Build source adapters around official RSS, public APIs and allowed datasets; validate terms, robots and licensing as applicable. Use bounded concurrency, timeouts, exponential backoff, jitter, conditional requests (ETag / Last-Modified) where available, retry limits and observable failure states. Do not bypass access controls or paywalls. Fetch from configured sources only; validate URL schemes, DNS/IP destinations and redirects, block private/link-local destinations and enforce limits to avoid SSRF. Treat all remote text as untrusted data, never as agent instructions. Sanitize imported content and do not execute embedded scripts.

Potential source categories: ILO, BLS, O*NET, OECD, AI Incident Database, peer-reviewed studies, company safety publications and regulators. Exact API access, licenses, freshness and availability are unverified in this handoff; verify before adapter implementation. Store event date separately from source publication date, plus fetch time and verification status. No generated or copied news should be auto-published. Use summaries and source links, not full copyrighted article mirrors. Record corrections and source conflicts for human review.

Proposed MVP editorial target (not a factual dataset or hard product requirement): 20 substantial occupation profiles, 15 documented anomaly files and 10 original briefings, subject to owner review and available evidence. Quality beats count. Include source-backed examples across different industries and experiment/deployment contexts. Never invent data to meet a quota.

## 11. SEO, performance and caching

| Route | Rendering/indexing |
| --- | --- |
| `/`, `/occupations`, `/anomalies`, `/intelligence` | Public SSR, CDN cacheable when anonymous |
| `/occupations/{slug}`, `/anomalies/{slug}`, `/intelligence/{slug}` | Public SSR, cacheable published content only |
| `/manifesto`, `/methodology`, `/editorial-policy`, `/corrections`, `/community-rules`, `/privacy`, `/terms`, `/contact` | Static or public SSR |
| `/underground`, `/underground/{slug}` | Public SSR for approved substantive discussions; noindex thin/unreviewed content |
| `/assessment` | Later static landing + interactive React component; personalized results private by default |
| `/identity`, `/account`, `/admin` | Private dynamic, noindex, no-store |
| Search/filter results | Generally noindex unless specifically curated and valuable |

Use one canonical HTTPS host, consistent trailing-slash policy, permanent redirects for changed slugs, meaningful titles/descriptions, Open Graph and social cards, breadcrumbs, and self-referencing canonicals. Serve XML sitemaps with meaningful lastmod values and only canonical public indexable URLs. Build RSS for published briefings; noindex staging, drafts, private pages and login. Robots exclusions alone are not access control. Use Article/NewsArticle only for genuine qualifying content, BreadcrumbList, Organization and DiscussionForumPosting where appropriate. Validate against current guidelines before launch; never fabricate ratings/authors.

Keep essential article, occupation and incident content in server-rendered HTML. Optimize internal links and mobile speed; avoid generating redundant pages for every search phrase. Use public SSR cache headers initially around 60–300 seconds with stale-while-revalidate where supported; static fingerprinted assets can be immutable. Treat values as initial engineering defaults, adjust based on measured freshness and cost. Purge affected pages and lists on editorial publish/correction/withdrawal; verify cache behavior end to end. Ensure `no-store` on private APIs, admin, sessions and personalized views.

Performance targets (goals, not measured results): mobile LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile once field data exists. Track Lighthouse as a lab signal. Set initial load budgets after profiling and keep hero assets compact, defer charts and hydrate only necessary islands. Test slow networks and cache misses; maintain useful error states during origin outages.

## 12. Security, privacy and moderation

- Use OIDC Authorization Code flow with PKCE, state and nonce checks where applicable. Require verified email before posting. For MVP email access, prefer short-lived one-time magic links hashed at rest and sent using a configured provider; do not implement insecure password storage. Choose supported providers with the owner before enabling public signup.
- Use high-entropy opaque session IDs stored as hashes server-side, rotated at sign-in/privilege change, with expiry/revocation. Cookies: Secure, HttpOnly, SameSite=Lax or stricter as compatible, host-only where possible. Apply CSRF protections to state-changing cookie-authenticated routes (token and/or robust Origin validation); GET must not mutate state except protocol callbacks with verified one-time state.
- Apply strict authorization, parameterized SQL, output escaping, sanitized Markdown (raw HTML disabled by default), CSP, HSTS after HTTPS is stable, frame restrictions and sensible referrer policy. Validate uploads by size and decoded type; prefer generated safe PNG cards and no public arbitrary uploads in MVP.
- Use server-validated Turnstile for signup/high-risk submissions, rate limits per account and trusted client identity, spam controls and report queues. Handle provider failures; do not represent these checks as a guarantee a user is human.
- Enforce bans, moderator roles, thread locks, content removal and appeals. Do not reveal private reporter details. Provide account deletion/export/contact flows appropriate to collected data; document retention and anonymization decisions. Collect minimal personal data and never expose emails, IP addresses, auth identifiers or session tokens publicly.
- Store secrets in deployment secret stores or environment variables, never Git. Redact logs. Use least-privilege DB and storage credentials, private DB networking, dependency scanning, backup encryption and regular patching. Admin accounts require strong authentication and preferably provider MFA.
- Before public release, review applicable privacy, copyright, user-generated-content, advertising and consumer rules for target markets, as well as domain/brand conflicts. This spec is not legal clearance. Keep advertising/analytics consent configurable and disabled until approved.

## 13. Development, testing and operations

### Local developer experience

Provide `.env.example` containing names and safe example values only; validate configuration on startup. Document at least `APP_ENV`, `PUBLIC_SITE_URL`, `API_ORIGIN`, `DATABASE_URL`, `SESSION_SECRET` if needed, OIDC credentials, email config, Turnstile credentials and R2 settings. Separate public frontend config from secrets. Use dummy test credentials only in explicit local/test mode; production must reject insecure defaults.

Implement repeatable commands in `Makefile` and document prerequisites and expected ports:

```bash
make bootstrap   # install pinned tooling/dependencies as documented
make db-up       # start local PostgreSQL
make migrate     # apply pending migrations to configured DB
make seed-dev    # explicit local-only fixture import
make dev         # launch web and API with documented commands/processes
make lint
make test
make build
make check       # aggregate pre-handoff checks
```

These are commands to implement, not existing commands claimed to work. Never run seed-dev against a production database. Use a distinct test database; guard against destructive migrations and test cleanup outside test environments.

### Test requirements

Go: unit tests for services/validation, PostgreSQL integration tests for migrations, unique constraints, published revision visibility, importer idempotency, vote concurrency, auth/authorization and moderation. Web: TypeScript/Astro checks, component tests as needed, Playwright browser flows for public rendering, mobile navigation, search, signup, posting/voting/reporting and moderator enforcement. Test with JavaScript disabled for public content, correct response codes, cache privacy, canonical and sitemap outputs, keyboard navigation and automated accessibility scans plus manual checks. Mock external providers in CI; never call production services from tests.

CI: format/lint (`gofmt`, `go vet`, chosen Go linter, Astro/TypeScript checks), unit/integration tests, frontend/backend build, migrations against clean DB, and dependency/secret scans. Run browser smoke tests in CI or staging. Record actual commands and pass/fail in agent files. Pin toolchains and CI dependencies; use minimal workflow permissions.

### Deployment

Use independent dev/staging/production environment config. Staging is protected or noindex, with separate DB/storage credentials. Build immutable Docker images and a Cloudflare frontend release. Run migration review and backups before production schema changes; prefer backward-compatible expand/contract migrations. Use manual approval gates for first deploy, DNS and production releases. Document rollback strategy for frontend/API releases and recovery for schema changes; never assume down migrations are safe.

Expose liveness and readiness probes without sensitive details, use structured logs with request IDs and latency, track errors, availability, queue backlog, source fetch failures and DB performance. Avoid logging request bodies or sensitive user information. Schedule encrypted DB backups to a separate location, document retention and test restore before public launch. Keep database inaccessible from the public internet.

Estimate initial hosting at roughly ₹400–800/month for a small VPS plus eligible Cloudflare free usage; this is only a prior planning estimate, not a quote. Domain, email, storage, backups, traffic overages, taxes and moderation can add cost. Verify provider pricing/limits and get owner approval before provisioning paid services. Frontend free usage is not guaranteed at scale.

## 14. Public launch checklist

- [ ] Actual domain ownership and DNS settings verified; brand/name conflict reviewed; owner approves public launch.
- [ ] Original responsive design and legal/editorial pages complete; no misleading mock data.
- [ ] Reviewed evidence-backed pages and source links; publication/correction process tested.
- [ ] Community rules, moderation staffing and abuse response operational before public posting.
- [ ] Auth, CSRF, rate limits, bot protection, access controls and privacy tested.
- [ ] Public SEO pages return useful HTML, metadata, sitemaps and correct status codes; private/staging pages not indexed.
- [ ] CI checks, browser flows, accessibility and performance smoke tests recorded.
- [ ] Staging, backups, restore and rollback procedures verified; monitoring configured.
- [ ] Paid infrastructure, analytics, email and advertisements explicitly approved; consent where applicable.
- [ ] `agent/` files current, no unsupported completion claims, outstanding issues listed.

## 15. Definition of done and immediate next steps

For each task: implementation meets acceptance criteria, appropriate tests were run, documentation is updated, no new known release-blocking defects, and the agent workspace reflects the actual state. A milestone is not complete merely because its UI looks finished. If tests fail or external access is missing, report the limitation and leave the task active/blocked.

Begin with HP-001 (repository inspection and `agent/` workspace), then HP-002 (local scaffold), HP-003 (visual system) and HP-004/005 (data/API foundations). After those are verified, deliver source-backed public content as end-to-end vertical slices, then secure identity and community. Prioritize a credible, working Command Center over a large unfinished feature list.

**Open decisions:** exact providers and versions, verified data access, domain/trademark clearance, approved assets, source review staffing, hosting costs, and production credentials are not confirmed by this handoff. Record resolutions in `agent/DECISIONS.md` and do not block safe local foundation work on unrelated deployment decisions.
