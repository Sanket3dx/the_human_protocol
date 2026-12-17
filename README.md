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

## Deployment — GitHub Pages

Phase 1 deploys on pushes to `phase1` using `.github/workflows/deploy-pages.yml`. Set the repository's **Settings → Pages → Source** to **GitHub Actions**. GitHub's configure-pages step supplies the deployment origin and repository base path; no custom domain or DNS changes are required.

Expected project URL: https://sanket3dx.github.io/the_human_protocol/

The hosted build is a public preview: `PUBLIC_PREVIEW=true` adds noindex to all HTML pages. It is not access-controlled. Do not publish real editorial content or enable indexing before the release gate. The existing check workflow also verifies the domain-root build independently. Check the Actions tab for the actual deployment result. If Pages' environment restricts deployments to the default branch, allow `phase1` in the `github-pages` environment settings.

To replicate the Pages build locally:

```sh
SITE_ORIGIN=https://sanket3dx.github.io SITE_BASE=/the_human_protocol PUBLIC_PREVIEW=true pnpm build
SITE_ORIGIN=https://sanket3dx.github.io SITE_BASE=/the_human_protocol PUBLIC_PREVIEW=true pnpm test
```

The default local build targets humanprotocol.net at the root path. Cloudflare-specific redirects/headers are retained for potential future hosting; GitHub Pages does not enforce them. Local asset and navigation paths use `sitePath()`. In Markdown content, prefer relative links or the full actual site URL; root-relative manually authored links need the deployed base path.

Read [IDEA.md](IDEA.md) for the long-term product vision and [agent/PROGRESS.md](agent/PROGRESS.md) for the current handoff.
