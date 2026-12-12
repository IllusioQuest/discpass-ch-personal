import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_DESCRIPTION, pageMeta, SITE_URL, sitemapPaths } from '../src/content/seo';

/**
 * `public/sitemap.xml` is generated from the content and must stay in sync.
 * After adding a task type, lab, generator or page, regenerate it with
 *   UPDATE_SITEMAP=1 npx vitest run tools/seo.spec.ts
 */
const file = join(process.cwd(), 'public', 'sitemap.xml');

function sitemap(): string {
  const urls = sitemapPaths().map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

describe('sitemap', () => {
  it('is up to date (UPDATE_SITEMAP=1 to regenerate)', () => {
    if (process.env['UPDATE_SITEMAP']) writeFileSync(file, sitemap());
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe(sitemap());
  });

  it('lists only pages with a title and description, each once', () => {
    const paths = sitemapPaths();
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) {
      const m = pageMeta(p);
      expect(m, p).toBeDefined();
      expect(m?.title.length, p).toBeLessThanOrEqual(90);
      expect(m?.description.length, p).toBeGreaterThan(40);
      expect(m?.description.length, p).toBeLessThanOrEqual(200);
    }
  });

  it('knows no unknown pages', () => {
    expect(pageMeta('/tasks/no-such-type')).toBeUndefined();
    expect(pageMeta('/nope')).toBeUndefined();
  });
});

describe('static preview tags in src/index.html', () => {
  const html = readFileSync(join(process.cwd(), 'src', 'index.html'), 'utf8');
  const attr = (selector: RegExp) => selector.exec(html.replace(/\s+/g, ' '))?.[1];

  it('match the home page metadata', () => {
    const home = pageMeta('/');
    expect(attr(/<title>([^<]*)<\/title>/)).toBe(home?.title);
    expect(attr(/property="og:title" content="([^"]*)"/)).toBe(home?.title);
    expect(attr(/name="description" content="([^"]*)"/)).toBe(DEFAULT_DESCRIPTION);
    expect(attr(/property="og:description" content="([^"]*)"/)).toBe(DEFAULT_DESCRIPTION);
  });

  it('point to an existing preview image of the stated size', () => {
    const image = attr(/property="og:image" content="([^"]*)"/);
    expect(image).toBe(`${SITE_URL}/og-image.png`);
    const png = readFileSync(join(process.cwd(), 'public', 'og-image.png'));
    expect(png.readUInt32BE(16)).toBe(Number(attr(/property="og:image:width" content="(\d+)"/)));
    expect(png.readUInt32BE(20)).toBe(Number(attr(/property="og:image:height" content="(\d+)"/)));
    expect(png.length).toBeLessThan(300_000);
  });
});
