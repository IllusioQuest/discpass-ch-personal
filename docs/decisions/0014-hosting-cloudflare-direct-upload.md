# ADR-0014: Hosting on Cloudflare Workers (static assets), deployed by CI

Status: accepted, 2026-12-11; amended 2026-12-12 (Pages → Workers static
assets; exercise sheets committed; automatic deploys from GitHub Actions)

## Context

Static SPA, expected ≤ 50 (possibly a few hundred) users, the domain
discpass.ch is owned and its DNS is on Cloudflare. The official exercise
sheets (problem statements only) are published with the site.

## Options

- **Cloudflare Workers with static assets** — Cloudflare's current platform
  for static sites (Pages is being folded into Workers; since late 2026
  `wrangler pages` delegates new projects to Workers). Requests for assets run
  no code and are free and unmetered; native SPA fallback
  (`not_found_handling: "single-page-application"`), `_headers` support,
  custom domains with automatic DNS and certificates, versions/rollbacks,
  observability.
- Cloudflare Pages (classic) — still works via `wrangler pages … --force`,
  but is the "previous version"; a new project would have to migrate later.
- Netlify / GitHub Pages — also free, no advantage here.
- DigitalOcean App Platform, GCP (load balancer ≈ USD 18+/month) — no
  advantage.

## Decision

An assets-only Worker named `discpass`, configured in `wrangler.jsonc`, served
only at the custom domain `discpass.ch` (no `*.workers.dev`, no preview URLs).
The custom domain was attached once (2026-12-12) and is **not** part of
`wrangler.jsonc`: deploys leave it untouched, so the CI token needs no access
to the zone or its DNS.
`public/_redirects` was removed: the SPA fallback is a Workers setting.

**Deploys are automatic**: the `deploy` job in `.github/workflows/ci.yml` runs
on every push to `main` of `discrete-math-support/discpass-ch`, after the
`verify` job (build, tests, formatting) passed. It runs
`tools/check-deploy-assets.mjs`, builds, and calls `tools/deploy.mjs`
(`wrangler deploy` via `npx` at a pinned version — wrangler is not a project
dependency). Forks never deploy. Credentials are the secrets
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the `production`
environment; the token is an account-owned token limited to the Worker
`discpass` ("Individual Workers", no zone or DNS rights). A manual deploy (`npm run deploy`, credentials from
`~/.config/discpass/cloudflare.env`) remains possible for emergencies.

The exercise sheets are committed as `public/sheets/hs26/exercise-NN.pdf`;
master solutions never are (`tools/exercise-sheets.spec.ts` in CI,
`tools/check-deploy-assets.mjs` before every deploy).

Zone settings, set once outside the repo (2026-12-12): "Always Use HTTPS"
is on (HTTP gets a 301 to HTTPS; HSTS comes from `public/_headers`), and a
single redirect rule sends `www.discpass.ch/*` with a 301 to
`https://discpass.ch/*`, keeping path and query. Cloudflare Web Analytics (RUM) is enabled for
`discpass.ch` with automatic script injection (2026-12-12); the About page
discloses it. A `Cache-Control: no-transform` header would stop the
injection. The `www` AAAA record
(`100::`, proxied) only exists so that the rule can fire.

## Consequences

Running cost: 0 CHF beyond the domain. Merging a PR into `main` publishes it
within minutes. If the domain is ever detached, re-attach it in the dashboard
(Worker `discpass` → Settings → Domains & Routes) or via the API with a token
that has DNS rights on the zone; deploys will not restore it. Unknown paths, including missing files, return `index.html`
with status 200 (same as the former Pages fallback); real 404s would need
Worker code.
