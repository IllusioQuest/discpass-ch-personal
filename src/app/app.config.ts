import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { LocalStorageProgressStore } from './services/local-storage-progress-store.service';
import { PROGRESS_STORE } from './services/progress-store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    // v1 binds the localStorage implementation; a remote store is a swap here
    // and nowhere else (ADR-0006).
    { provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore },
  ],
};
