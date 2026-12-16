import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, InjectionToken, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** One counted answer, as sent to the server. */
export interface SyncAttempt {
  /** `drill:<id>` or `task:<id>`. */
  readonly item: string;
  /** The concrete question (`seed:123`, `seed:123:medium`); counted once per item. */
  readonly instance: string;
  readonly at: string;
  readonly correct: boolean;
}

/** The server's totals per item, covering every device. */
export interface SyncSummary {
  readonly item: string;
  readonly correct: number;
  readonly total: number;
  readonly lastAt: string;
}

export type SyncResult =
  | { readonly status: 'ok'; readonly items: readonly SyncSummary[] }
  /** The server answered but nobody is signed in. */
  | { readonly status: 'signed-out' }
  /** No server here (static hosting, local dev) or no network. */
  | { readonly status: 'unavailable' };

/** Sends new attempts and returns the totals; an empty list only pulls. */
export interface PracticeSyncClient {
  push(attempts: readonly SyncAttempt[]): Promise<SyncResult>;
}

export const PRACTICE_SYNC = new InjectionToken<PracticeSyncClient>('PracticeSyncClient', {
  factory: () => inject(NotizenSync),
});

/** Where the Notizen app lives relative to this site, which is served at /discpass/. */
export const NOTIZEN_HOME = '/';

/**
 * Progress sync with the Notizen backend (`/api/discpass/…`), which serves
 * this site under the same origin, so its session cookie signs us in.
 */
@Service()
export class NotizenSync implements PracticeSyncClient {
  private readonly http = inject(HttpClient);

  async push(attempts: readonly SyncAttempt[]): Promise<SyncResult> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ items?: unknown }>('/api/discpass/attempts', { attempts }),
      );
      return Array.isArray(res?.items)
        ? { status: 'ok', items: res.items.filter(isSummary) }
        : { status: 'unavailable' };
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 401) return { status: 'signed-out' };
      return { status: 'unavailable' };
    }
  }
}

function isSummary(value: unknown): value is SyncSummary {
  const v = value as Partial<SyncSummary> | null;
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof v.item === 'string' &&
    typeof v.correct === 'number' &&
    typeof v.total === 'number' &&
    typeof v.lastAt === 'string'
  );
}
