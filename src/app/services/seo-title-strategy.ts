import { inject, Service } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { PlatformService } from './platform.service';

/**
 * Sets the document title and the search/sharing metadata after every
 * navigation, from `@content/seo` (ADR-0016). Pages it does not know (404s,
 * unknown ids) get `noindex` and no canonical link.
 *
 * The metadata module pulls in all content, so it is loaded lazily: the
 * route's own title applies at once and is refined when the module arrives.
 */
@Service()
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly platform = inject(PlatformService);
  private navigation = 0;

  override updateTitle(snapshot: RouterStateSnapshot): Promise<void> {
    const id = ++this.navigation;
    const routeTitle = this.buildTitle(snapshot);
    if (routeTitle) this.title.setTitle(routeTitle);

    return import('@content/seo').then((seo) => {
      if (id !== this.navigation) return; // a later navigation won
      const path = canonicalPath(snapshot.url);
      const known = seo.pageMeta(path);
      const title = known?.title ?? routeTitle ?? seo.SITE_NAME;
      const description = known?.description ?? seo.DEFAULT_DESCRIPTION;
      const url = `${seo.SITE_URL}${path}`;

      this.title.setTitle(title);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ property: 'og:url', content: url });
      if (known) {
        this.meta.removeTag("name='robots'");
      } else {
        this.meta.updateTag({ name: 'robots', content: 'noindex' });
      }
      this.platform.setCanonical(known ? url : null);
    });
  }
}

/** `/map?c=x#y` → `/map`; `/tasks/` → `/tasks`; `''` → `/`. */
export function canonicalPath(url: string): string {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '' ? '/' : path;
}
