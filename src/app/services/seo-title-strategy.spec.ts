import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { canonicalPath, SeoTitleStrategy } from './seo-title-strategy';

@Component({ template: '' })
class Blank {}

describe('SeoTitleStrategy', () => {
  let router: Router;
  let title: Title;
  let meta: Meta;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'map', title: 'Concept map', component: Blank },
          { path: 'tasks/:id', title: 'Task type', component: Blank },
          { path: '**', title: 'Page not found — discpass.ch', component: Blank },
        ]),
        { provide: TitleStrategy, useExisting: SeoTitleStrategy },
      ],
    });
    router = TestBed.inject(Router);
    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
    doc = TestBed.inject(DOCUMENT);
  });

  /** Navigate and wait for the lazily loaded metadata to be applied. */
  async function go(url: string) {
    await router.navigateByUrl(url);
    await TestBed.inject(SeoTitleStrategy).updateTitle(router.routerState.snapshot);
  }

  const canonical = () =>
    doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href');

  it('sets title, description and canonical link of known pages, ignoring the query', async () => {
    await go('/map?c=def-3.23');
    expect(title.getTitle()).toContain('Concept map');
    expect(meta.getTag("name='description'")?.content).toContain('dependency graph');
    expect(meta.getTag("property='og:url'")?.content).toBe('https://discpass.ch/map');
    expect(canonical()).toBe('https://discpass.ch/map');
    expect(meta.getTag("name='robots'")).toBeNull();
  });

  it('names a task type in plain text, without TeX', async () => {
    await go('/tasks/pigeonhole');
    expect(title.getTitle()).toBe('Pigeonhole arguments — discpass.ch');
  });

  it('marks unknown pages noindex and drops the canonical link', async () => {
    await go('/map');
    await go('/tasks/no-such-type');
    expect(title.getTitle()).toBe('Task type');
    expect(meta.getTag("name='robots'")?.content).toBe('noindex');
    expect(canonical()).toBeUndefined();

    await go('/wp-login.php');
    expect(title.getTitle()).toBe('Page not found — discpass.ch');
    expect(meta.getTag("name='robots'")?.content).toBe('noindex');
  });

  it('normalises paths', () => {
    expect(canonicalPath('/map?c=x#y')).toBe('/map');
    expect(canonicalPath('/tasks/')).toBe('/tasks');
    expect(canonicalPath('')).toBe('/');
    expect(canonicalPath('/')).toBe('/');
  });
});
