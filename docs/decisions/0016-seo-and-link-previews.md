# ADR-0016: Search and link-preview metadata without prerendering

Status: accepted (2026-12-12)

## Context

The site is a static SPA without SSR or prerendering (ADR-0002). Students
share links in WhatsApp groups, and the site should be findable. Link-preview
bots (WhatsApp, Signal, Slack, …) do not run JavaScript; search engines
(Google, Bing) do.

## Decision

- **One source of metadata**: `src/content/seo.ts` gives a title and
  description for every indexable URL (static pages, task types, topics,
  labs, task generators), derived from the content data. TeX in titles is
  converted to Unicode by `plainText` (`src/content/plain-text.ts`).
- **Per page at runtime**: a custom `TitleStrategy` (`SeoTitleStrategy`)
  sets title, description, `og:*` and the canonical link after every
  navigation. Unknown pages (404s, unknown ids) get `noindex` and no canonical
  link, because the SPA answers every path with status 200.
- **Static defaults** in `src/index.html` for preview bots: Open Graph and
  Twitter tags with `public/og-image.png` (1200×630, source
  `tools/og-image.svg`), plus a schema.org `WebSite` block. Every shared link
  therefore previews as the site, not as the specific page.
- **`public/sitemap.xml`** is generated from the same data;
  `tools/seo.spec.ts` fails CI when it or the static tags drift.
  `robots.txt` allows everything. The exercise sheets stay out of search
  results through `X-Robots-Tag: noindex` in `_headers`; robots.txt must not
  block them, or crawlers would never see that header.

## Consequences

Page-specific previews in chats would need prerendering or a Worker that
rewrites the head per path; not worth it for now. Search engines see the
per-page titles. After adding a page, task type, lab or generator, regenerate
the sitemap with `UPDATE_SITEMAP=1 npx vitest run tools/seo.spec.ts`.
