# The Human Protocol — Phased Development Plan

**Source documents:** `IDEA.md` and `TECHNICAL_SPEC.md`  
**Plan status:** Initial implementation plan  
**Product direction:** Evidence-backed intelligence and community network focused on AI's consequences for humanity

## 1. Recommended delivery strategy

Build the product as a sequence of vertical slices. Each phase should leave the repository runnable and should end with a reviewable outcome, automated checks, and an updated `agent/` status record.

The first public release should be a credible editorial website before it becomes a large social network. Community features must follow identity, moderation, privacy, and abuse-response foundations. Expansion tools should wait until the underlying data and audience demand justify them.

## 2. Phase overview

| Phase | Name | Outcome | Scope | Exit gate |
| --- | --- | --- | --- | --- |
| 0 | Alignment and repository setup | A documented, reproducible starting point | Repository inspection, agent workspace, decisions, local prerequisites | Team can start any task without guessing current state |
| 1 | Technical foundation | Web, API, database, and design system run locally | Astro, Go, PostgreSQL, migrations, API conventions, responsive UI shell | Fresh checkout passes bootstrap, checks, and local smoke test |
| 2 | Evidence and editorial core | The platform can publish trustworthy public intelligence | Sources, evidence, review workflow, anomalies, occupations, briefings | A reviewer can publish, correct, and withdraw content with provenance |
| 3 | Public Command Center | A useful, discoverable MVP website exists | Homepage, manifesto, search, cross-links, SEO, seed content | Public pages are fast, accessible, honest about missing data, and indexable |
| 4 | Identity and safe participation | Real members can participate safely | Secure identity, member cards, rules, reports, moderation, forum | Posting is gated, moderated, auditable, and privacy-tested |
| 5 | Staging, launch readiness, and release | The MVP can be responsibly launched | CI/CD, staging, backups, observability, security, performance, launch review | Owner approves launch and every launch checklist item is satisfied |
| 6 | Post-launch expansion | Product depth grows from measured demand | Data gatherer, assessments, workforce data, timelines, maps, simulator, newsletter | Each addition has evidence, demand, ownership, and a rollback plan |

## 3. Detailed phases

### Phase 0 — Alignment and repository setup

**Goal:** Establish the project record and remove ambiguity before implementation.

**Tasks:**

- HP-001 — inspect the repository, branch, tooling, existing changes, and instructions.
- Create the required `agent/` files: `README.md`, `PROGRESS.md`, `DONE.md`, `IN_PROGRESS.md`, `TODO.md`, `DECISIONS.md`, and `CHANGELOG.md`.
- Add or preserve root `AGENTS.md` instructions to read both source documents and update status files.
- Record unresolved choices: framework versions, identity/email providers, source access, hosting, domain/name clearance, approved imagery, and editorial staffing.
- Confirm that no current content, statistics, community activity, or incident claims are represented as real without sources.

**Deliverable:** A clean project inventory, ordered backlog, decision log, and documented next task.

**Exit criteria:** The next developer can run the documented commands and identify the active task, blockers, and verification status.

### Phase 1 — Technical foundation and visual system

**Goal:** Create a stable local platform and the original Last Human Network interface language.

**Tasks:**

- HP-002 — scaffold Astro + React + TypeScript, Go + Gin, PostgreSQL Compose, environment validation, and reproducible commands.
- HP-003 — implement color tokens, typography, spacing, panels, buttons, status labels, responsive navigation, focus states, reduced motion, and accessible empty/loading/error states.
- HP-004 — create initial PostgreSQL migrations, sqlc/pgx setup, constraints, indexes, and database integration tests.
- HP-005 — implement API configuration, `/healthz`, `/readyz`, request IDs, structured logging, safe errors, and initial OpenAPI documentation.
- Choose one original or properly licensed visual treatment; keep reference artwork separate from production assets.

**Deliverable:** A runnable shell with a responsive layout, a healthy API, and a fresh database that migrates successfully.

**Exit criteria:** `make check` or the documented equivalent passes on a clean environment; public shell content remains usable without JavaScript.

### Phase 2 — Evidence and editorial core

**Goal:** Make evidence provenance and human review first-class product capabilities.

**Tasks:**

- HP-006 — implement sources, evidence records, drafts, review states, published revisions, corrections, withdrawal, role checks, and audit history.
- HP-007 — build Anomaly Archive index/detail pages with stable case IDs, event/publication dates, evidence classification, limitations, and source links.
- HP-008 — build Occupation Index index/detail pages with task exposure, observed employment change, uncertainty, methodology, geography, and linked studies. Keep exposure distinct from displacement.
- HP-009 — build Intelligence Briefings list/detail pages with original-source links, event versus publication dates, corrections, and opinion/developing-story labels.
- HP-017 — create the public methodology, editorial policy, correction policy, community rules draft, privacy, terms, and contact pages.

**Deliverable:** Three evidence-backed content types can be reviewed, published, corrected, and rendered as SEO-friendly HTML.

**Exit criteria:** A reviewer can trace every published claim to source records; draft content cannot appear publicly; corrections preserve revision history.

### Phase 3 — Public Command Center and MVP discovery

**Goal:** Ship the smallest complete public experience described in the product vision.

**Tasks:**

- HP-010 — build the Command Center hero, navigation, metrics, transmissions, anomaly and occupation cards, profession search entry point, and manifesto routes.
- Show only derived, scoped, dated metrics. Use explicit `Not yet available` states where data is missing.
- HP-011 — add bounded PostgreSQL search, filters, related links between occupations, anomalies, briefings, and sources, plus accessible result states.
- HP-012 — add canonical URLs, metadata, Open Graph cards, correct status codes, sitemap, robots, RSS, breadcrumbs, and validated structured data.
- Seed only owner-reviewed content; do not invent counts, headlines, members, danger indicators, testimonials, or activity.

**Deliverable:** A coherent, responsive, indexable MVP that communicates the mission and provides useful evidence-backed exploration.

**Exit criteria:** Homepage and public detail pages work on mobile, keyboard navigation, slow connections, and with JavaScript disabled for core reading; SEO and accessibility checks are recorded.

### Phase 4 — Identity and safe participation

**Goal:** Add participation only after security and moderation controls exist.

**Tasks:**

- HP-013 — implement OIDC and/or approved email verification, opaque server-side sessions, CSRF protection, roles, rate limits, Turnstile where appropriate, and authentication tests.
- HP-014 — implement stable member numbers and opt-in public-safe Resistance Cards. Make clear that a member number is not proof that a person is human.
- HP-015 — implement community rules, report queue, moderator actions, audit logs, bans/locks, privacy protections, and an appeal contact before opening public posting.
- HP-016 — implement Underground threads, comments, votes, pagination, safe Markdown rendering, moderation enforcement, and concurrency tests.

**Deliverable:** A gated community where users can register, participate, report abuse, and appeal moderation decisions without exposing private account data.

**Exit criteria:** Verified accounts only can post; moderation is staffed and testable; abuse, authorization, privacy, and concurrent voting flows pass review.

### Phase 5 — Staging, launch readiness, and public release

**Goal:** Prove the system can be operated responsibly before public launch.

**Tasks:**

- HP-019 — establish CI, staging configuration, protected/noindex staging, smoke tests, health checks, structured operational logs, backups, restore verification, monitoring, and rollback documentation.
- Run frontend, backend, migration, integration, browser, accessibility, security, and performance checks.
- Review brand/domain conflicts, copyright and source permissions, privacy and user-generated-content requirements, and target-market launch obligations.
- Verify real editorial seed content, source links, corrections, empty states, and content ownership.
- Staff moderation and document response procedures.
- HP-020 — execute the public launch gate only after owner approval.

**Deliverable:** A reviewed release candidate and an explicit go/no-go decision.

**Exit criteria:** Every item in the public launch checklist in `TECHNICAL_SPEC.md` is checked with evidence. No deployment, DNS change, paid service, or public publication occurs without owner authorization.

### Phase 6 — Post-launch expansion

**Goal:** Expand based on evidence, capacity, and measured user needs rather than speculative scope.

**Recommended order:**

1. HP-018 — allowlisted source gatherer and editorial review queue; imports never auto-publish.
2. HP-021 — explainable profession assessment and share cards, private by default.
3. HP-022 — documented workforce events, AI attribution, model milestones, and corporations.
4. HP-023 — clearly hypothetical future simulator and accessible impact map.
5. HP-024 — consent-based newsletter, transparent risk observatory, and carefully disclosed monetization.

**Expansion rule:** Do not add a feature merely because it is visually compelling. Require a clear user problem, evidence/data owner, methodology, accessibility plan, privacy impact, operational owner, and success measure before starting.

## 4. MVP boundary

### Included in the first public release

- Command Center and responsive navigation
- Manifesto and public editorial/methodology/policy pages
- Intelligence Briefings
- Anomaly Archives
- Obsolescence Index occupation pages
- Evidence sources, review workflow, corrections, and audit trail
- Search and cross-linking
- SEO, RSS, accessible server-rendered public pages
- Secure identity and member-safe identity cards
- Moderated Underground community, if moderation is genuinely staffed
- CI, staging, backups, monitoring, and launch verification

### Explicitly deferred

- Personalized profession assessment
- Workforce displacement monitor and corporate watchlist
- AI evolution timeline beyond the initial content model
- Future simulator and human impact map
- Risk countdown or unsupported threat score
- Newsletter and monetization
- External search clusters, microservices, Kubernetes, Redis, Elasticsearch, vector databases, and runtime generative AI dependencies

## 5. Cross-cutting quality rules

- Evidence quality, impact/severity, uncertainty, and source coverage are separate fields; never collapse them into a sensational score.
- Separate task exposure, occupational exposure, observed employment changes, and verified displacement.
- Keep event date, publication date, and access/review date distinct.
- Never auto-publish imported material or copy full copyrighted articles.
- Never fake activity, members, metrics, testimonials, threats, headlines, or countdowns.
- Keep public reading functional with JavaScript or external-service failures where practical.
- Treat authentication checks and bot protection as security controls, not proof of human identity.
- Every phase must record actual verification commands and results in `agent/` files.

## 6. First execution sequence

Start with the following bounded sequence:

1. HP-001 — inspect and initialize the agent workspace.
2. HP-002 — scaffold the local platform.
3. HP-003 — establish the visual system and responsive shell.
4. HP-004 and HP-005 — establish database and API foundations in parallel where practical.
5. HP-006 — implement the editorial workflow before building large content surfaces.
6. Deliver one complete vertical slice, preferably one anomaly or occupation page from source record to rendered public page.
7. Continue with HP-007, HP-008, HP-009, then HP-010 through HP-012.

This sequence creates a credible Command Center early while protecting the project from premature community or expansion work.

