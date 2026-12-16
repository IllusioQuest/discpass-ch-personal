import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withNavigationErrorHandler,
} from '@angular/router';
import { routes } from './app.routes';
import { LocalStorageProgressStore } from './services/local-storage-progress-store.service';
import { PlatformService } from './services/platform.service';
import { PROGRESS_STORE } from './services/progress-store';
import { SeoTitleStrategy } from './services/seo-title-strategy';
import { isStaleChunkError } from './services/stale-chunk';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Progress sync with the Notizen backend when served from there.
    provideHttpClient(withFetch()),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      // A tab opened before the latest deploy cannot load the new chunks;
      // load the target page fresh instead of silently doing nothing.
      withNavigationErrorHandler((event) => {
        if (isStaleChunkError(event.error)) {
          inject(PlatformService).reloadOnceAt(event.url);
        }
      }),
    ),
    // v1 binds the localStorage implementation; a remote store is a swap here
    // and nowhere else (ADR-0006).
    { provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore },
    // Titles, descriptions and canonical links per page (ADR-0016).
    { provide: TitleStrategy, useExisting: SeoTitleStrategy },
  ],
};
