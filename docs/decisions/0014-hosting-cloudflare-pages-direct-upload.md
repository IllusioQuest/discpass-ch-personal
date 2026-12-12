# ADR-0014: Hosting on Cloudflare Pages via direct upload

Status: accepted, 2026-12-11

## Context

Static SPA, expected ≤ 50 (possibly a few hundred) users, the domain
discpass.ch is owned. Exercise sheets must be published but not committed.

## Options

- **Cloudflare Pages** — free, unlimited bandwidth on the free plan, global
  CDN, automatic HTTPS for custom domains, honours `_headers` / `_redirects`.
- Netlify / GitHub Pages — also free; GitHub Pages cannot serve files that are
  not in the repo.
- DigitalOcean App Platform (static sites free up to 3 apps) — fine, but no
  advantage.
- Google Cloud Storage + HTTPS load balancer — roughly USD 18+/month for the
  load balancer alone; Firebase Hosting would be the GCP-family free option.

## Decision

Cloudflare Pages with **direct upload** (`npm run deploy` → `wrangler pages
deploy`) from the maintainer's machine, so `public/sheets/` (gitignored) ships
with the build. CI keeps verifying build, tests and formatting on every PR.

## Consequences

Running cost: 0 CHF beyond the domain. A Git-connected Pages build would also
work but would not include the exercise sheets.
