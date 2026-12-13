# Ordered backlog

| ID | Phase | Priority | Status | Depends on | Acceptance |
| --- | --- | --- | --- | --- | --- |
| HP-002 | 1 / Foundation | P0 | in progress | HP-001 | Astro and Go run locally; Compose PostgreSQL; env validation; reproducible bootstrap |
| HP-003 | 1 / Foundation | P0 | pending | HP-002 | Theme tokens, responsive navigation, accessible components, original assets/placeholders |
| HP-004 | 1 / Foundation | P0 | in progress | HP-002 | Initial schemas migrate on fresh DB; typed queries; integration tests |
| HP-005 | 1 / Foundation | P0 | done | HP-004 | Health/readiness, config, request IDs, logging, safe errors, OpenAPI |
| HP-006 | 2 / Editorial | P0 | in progress | HP-004, HP-005 | Draft/review/publish/correct states, sources, role enforcement, audit trail |
| HP-007 | 2 / Editorial | P0 | in progress | HP-003, HP-006 | Anomaly index/detail SSR, classifications, dates, sources, tests |
| HP-008 | 2 / Editorial | P0 | pending | HP-003, HP-006 | Occupation index/detail SSR, claims, exposure/displacement distinction |
| HP-009 | 2 / Editorial | P0 | pending | HP-003, HP-006 | Briefing list/detail, metadata, original sources, corrections |
| HP-010 | 3 / Command Center | P0 | pending | HP-003, HP-007, HP-008, HP-009 | Command Center with real metrics or explicit empty states |
| HP-011 | 3 / Discovery | P0 | pending | HP-007, HP-008, HP-009 | Bounded search, filters, related links, accessible UI |
| HP-012 | 3 / Discovery | P0 | pending | HP-007–HP-011 | Canonicals, status codes, sitemap, robots, metadata, RSS, structured data |
| HP-013 | 4 / Identity | P0 | pending | HP-005 | Secure identity, sessions, CSRF, roles, rate limits, bot controls |
| HP-014 | 4 / Identity | P1 | pending | HP-003, HP-013 | Real member numbers and opt-in public-safe cards |
| HP-015 | 4 / Community safety | P0 | pending | HP-013 | Rules, reports, moderators, audit logs, appeals |
| HP-016 | 4 / Community | P1 | pending | HP-015 | Threads, comments, votes, pagination, safe rendering, concurrency tests |
| HP-017 | 3 / Editorial | P0 | pending | HP-006–HP-009 | Owner-reviewed seed content and policy pages |
| HP-018 | 6 / Expansion | P1 | pending | HP-006 | Allowlisted, idempotent source gatherer and review queue |
| HP-019 | 5 / Operations | P0 | pending | HP-002, HP-005, HP-012, HP-013, HP-015 | CI, staging, smoke checks, backups/restore, monitoring, rollback |
| HP-020 | 5 / Launch | P0 | pending | HP-010–HP-019 | Owner-approved public launch gate |
| HP-021 | 6 / Expansion | P2 | pending | HP-008, HP-012 | Explainable profession assessment and sharing |
| HP-022 | 6 / Expansion | P2 | pending | HP-006, HP-008 | Workforce, timeline, and corporation data |
| HP-023 | 6 / Expansion | P2 | pending | HP-022 | Hypothetical simulator and accessible impact map |
| HP-024 | 6 / Expansion | P2 | pending | HP-020 | Newsletter, risk observatory, and monetization |
