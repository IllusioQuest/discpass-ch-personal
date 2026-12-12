# ADR-0002: Static SPA, no SSR or prerendering

Status: accepted, 2026-09.

## Context

v1 is a static build deployed to Cloudflare (Pages at first, now Workers static
assets — ADR-0014) with no backend. The app is
interactive tooling, not a content site competing on SEO or first-paint.

## Decision

SSR and prerendering stay off. To keep the option open cheaply, all
browser-only APIs (`localStorage`, `window`, `document`, `navigator`) are
accessed through a single injectable `PlatformService` guarded with
`isPlatformBrowser(inject(PLATFORM_ID))`. No other file may touch these APIs.

## Consequences

- Simple deploys (static artifacts), no server runtime to operate.
- Enabling prerendering later means auditing one service, not every component.
- Concept pages are not server-rendered; acceptable because the audience
  arrives via the course, not via search.
