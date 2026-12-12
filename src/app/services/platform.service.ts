import { DOCUMENT, inject, PLATFORM_ID, Service } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * The one file in the app that touches browser-only APIs (ADR-0002).
 *
 * Everything else — components, other services — goes through here, so that
 * enabling prerendering later means auditing this file and nothing else.
 * Every entry point is safe to call off-browser and safe when storage is
 * unavailable (private windows, blocked cookies) — it degrades, never throws.
 */
@Service()
export class PlatformService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly documentRef = inject(DOCUMENT);
  private readonly stylesheets = new Map<string, Promise<void>>();

  /** True only in a real browser; guards every API below. */
  readonly isBrowser = isPlatformBrowser(this.platformId);

  /** The document, injected rather than read off a global. */
  get document(): Document {
    return this.documentRef;
  }

  /** The window, or `null` when there is none. */
  get window(): (Window & typeof globalThis) | null {
    return this.isBrowser ? this.documentRef.defaultView : null;
  }

  /** Whether `localStorage` can actually be read and written right now. */
  get isStorageAvailable(): boolean {
    return this.storage !== null;
  }

  private get storage(): Storage | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      return this.window?.localStorage ?? null;
    } catch {
      // Access itself throws when site data is blocked.
      return null;
    }
  }

  readItem(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /** Returns false when the write was rejected (quota, private mode). */
  writeItem(key: string, value: string): boolean {
    try {
      this.storage?.setItem(key, value);
      return this.storage !== null;
    } catch {
      return false;
    }
  }

  removeItem(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // Nothing to do: the entry is unreachable either way.
    }
  }

  /** All stored keys starting with `prefix`, in insertion-independent order. */
  itemKeys(prefix = ''): string[] {
    const storage = this.storage;
    if (!storage) {
      return [];
    }
    const keys: string[] = [];
    try {
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (key !== null && key.startsWith(prefix)) {
          keys.push(key);
        }
      }
    } catch {
      return [];
    }
    return keys;
  }

  /**
   * Adds a stylesheet to the document head once, resolving when it has loaded.
   * Used to keep KaTeX's stylesheet out of the initial payload (ADR-0007).
   */
  loadStylesheet(href: string): Promise<void> {
    const pending = this.stylesheets.get(href);
    if (pending) {
      return pending;
    }
    if (!this.isBrowser) {
      return Promise.resolve();
    }

    const loaded = new Promise<void>((resolve, reject) => {
      const link = this.documentRef.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.addEventListener('load', () => resolve(), { once: true });
      link.addEventListener('error', () => reject(new Error(`Failed to load ${href}`)), {
        once: true,
      });
      this.documentRef.head.appendChild(link);
    });

    this.stylesheets.set(href, loaded);
    return loaded;
  }
}
