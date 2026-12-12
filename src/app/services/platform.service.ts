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
   * Full page load of `url`, at most once per `guardMs` in this tab — used to
   * pick up a new deploy when the running version is outdated, without ever
   * looping. Returns false if it did not reload (off-browser, no session
   * storage for the loop guard, or reloaded recently).
   */
  reloadOnceAt(url: string, guardMs = 30_000): boolean {
    const win = this.window;
    if (!win) {
      return false;
    }
    const key = 'discpass:stale-reload';
    try {
      const last = Number(win.sessionStorage.getItem(key) ?? 0);
      if (Date.now() - last < guardMs) {
        return false;
      }
      win.sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // Without session storage the loop guard cannot work: never reload.
      return false;
    }
    win.location.assign(url);
    return true;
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

  /**
   * Points `<link rel="canonical">` at `href`, or removes it for `null`.
   * Search engines render the page and read it; link previews do not.
   */
  setCanonical(href: string | null): void {
    const head = this.documentRef.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (href === null) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.documentRef.createElement('link');
      link.rel = 'canonical';
      head.appendChild(link);
    }
    link.href = href;
  }

  /** A hello for the curious who open the developer console. */
  greetConsole(lines: readonly string[]): void {
    if (!this.isBrowser) return;
    const style = 'font: 600 14px ui-serif, Georgia, serif; color: #2f5bb7';
    this.window?.console.log(`%c${lines.join('\n')}`, style);
  }
}
