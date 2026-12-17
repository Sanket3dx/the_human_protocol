# The Human Protocol — Phase 1

Evidence-backed intelligence about AI, work, unusual machine behavior and economic power. Phase 1 is an Astro static site with everything in this repository, independent of the Go/PostgreSQL architecture preserved on the `main` branch.

## Run locally

Requires Node.js 22.12+ (CI uses Node.js 24) and pnpm 11.25.0.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm test
pnpm preview
```

Output: `dist/`. No database, API, Docker, authentication, secrets, or runtime external data dependencies.

## Content

- `src/content/anomalies/*.json`: incident and experiment records.
- `src/content/professions/*.json`: occupational profiles.
- `src/content/transmissions/*.md`: editorial briefings.
- `src/content/power-and-wealth/*.md`: economic analysis.
- `src/data/sources.json`: canonical source metadata (one record per source).
- `src/content.config.ts`: collection schemas.
- `src/lib/catalog.ts`: published projection, referential validation, metrics and search.

The four draft templates are placeholders for authors; none are public. Start by copying a template to a meaningful slug and assigning a new permanent ID. See [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md) for field rules and publishing. All claims need human verification. No factual release content has been approved yet.

## Deployment (not performed)

Cloudflare Pages: select `phase1`, root directory the repository root, build command `pnpm build`, output directory `dist`, Node.js 24. Create a protected/noindex preview before a production deploy; confirm domain/brand clearance, content, policies and owner approval first. Cloudflare-specific redirects and basic headers are in `public/`. Analytics and advertising are not active.

CI on `phase1` runs the frozen dependency install, Astro check, build and static-output tests. This branch does not deploy automatically. `main` retains the earlier architecture and original PNGs.

Read [IDEA.md](IDEA.md) for the long-term product vision and [agent/PROGRESS.md](agent/PROGRESS.md) for the current handoff.
