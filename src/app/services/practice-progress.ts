import { computed, inject, Service, signal } from '@angular/core';
import { PRACTICE_SYNC, type SyncAttempt, type SyncSummary } from './notizen-sync';
import { PROGRESS_STORE, type AttemptRecord, type ProgressStore } from './progress-store';

/** Which kind of practice an item belongs to; part of the storage key. */
export type PracticeKind = 'drill' | 'task';

/** Counted results of one practice item (a drill or an exam-style generator). */
export interface PracticeSummary {
  readonly correct: number;
  readonly total: number;
  /** ISO-8601 timestamp of the latest counted attempt. */
  readonly lastAt: string;
}

/** What a practice tile shows: the score, its colour and whether it went stale. */
export interface TileStatus {
  readonly correct: number;
  readonly total: number;
  /** Share of correct attempts, 0…1. */
  readonly ratio: number;
  /** True when the item was last practised at least {@link STALE_AFTER_DAYS} days ago. */
  readonly stale: boolean;
  readonly lastAt: Date;
}

/** After this many days without practice a tile turns pale blue and shows a clock. */
export const STALE_AFTER_DAYS = 7;

/** Only the most recent attempts keep their timestamps; the counters keep everything. */
const MAX_STORED_ATTEMPTS = 200;

const PREFIX = 'practice:';
const OUTBOX_KEY = 'practice-sync:outbox';
const REMOTE_KEY = 'practice-sync:summary';
/** Attempts waiting for the server; beyond this the oldest are dropped. */
const MAX_OUTBOX = 2000;

/**
 * - `local`: no server here (static hosting); progress stays on this device.
 * - `signed-out`: the Notizen server is there, but nobody is signed in.
 * - `synced`: totals come from the server and cover every device.
 * - `offline`: synced before, the server is unreachable right now.
 */
export type SyncState = 'local' | 'signed-out' | 'synced' | 'offline';
const DAY_MS = 24 * 60 * 60 * 1000;

interface SummaryState {
  readonly correct: number;
  readonly total: number;
}

/** Pure: the tile status of a summary at a given moment, or undefined when never practised. */
export function tileStatus(
  summary: PracticeSummary | undefined,
  now: Date,
): TileStatus | undefined {
  if (!summary || summary.total === 0) return undefined;
  const lastAt = new Date(summary.lastAt);
  const age = now.getTime() - lastAt.getTime();
  return {
    correct: summary.correct,
    total: summary.total,
    ratio: summary.correct / summary.total,
    stale: Number.isFinite(age) && age >= STALE_AFTER_DAYS * DAY_MS,
    lastAt,
  };
}

/** Pure: server totals plus the attempts the server has not seen yet. */
export function withPending(
  remote: ReadonlyMap<string, PracticeSummary>,
  pending: readonly SyncAttempt[],
): ReadonlyMap<string, PracticeSummary> {
  const out = new Map(remote);
  for (const a of pending) {
    const s = out.get(a.item);
    out.set(a.item, {
      correct: (s?.correct ?? 0) + (a.correct ? 1 : 0),
      total: (s?.total ?? 0) + 1,
      lastAt: s && s.lastAt > a.at ? s.lastAt : a.at,
    });
  }
  return out;
}

/**
 * Per-item practice history (short questions and exam-style tasks).
 *
 * Every attempt is saved locally through the ProgressStore (ADR-0006) and
 * queued for the Notizen server. Once the server has answered, the tiles show
 * its totals (all devices) plus whatever is still queued; without a server
 * they show this device's own totals.
 *
 * Short questions are machine-checked; exam-style tasks are the student's own
 * report ("I solved it" / "Not yet"), never a verdict of the site.
 */
@Service()
export class PracticeProgress {
  private readonly store = inject(PROGRESS_STORE);
  private readonly sync = inject(PRACTICE_SYNC);

  private readonly local = signal<ReadonlyMap<string, PracticeSummary>>(new Map());
  private readonly remote = signal<ReadonlyMap<string, PracticeSummary> | undefined>(undefined);
  private readonly outbox = signal<readonly SyncAttempt[]>([]);
  private readonly loading: Promise<void>;
  private syncing: Promise<void> | undefined;
  private syncAgain = false;

  private readonly summaries = computed(() => {
    const remote = this.remote();
    return remote ? withPending(remote, this.outbox()) : this.local();
  });

  /** Where the numbers on the tiles come from. */
  readonly syncState = signal<SyncState>('local');

  /** The moment tiles are judged against; refreshed on {@link refreshNow}. */
  readonly now = signal(new Date());

  constructor() {
    this.loading = this.load();
    void this.syncNow();
  }

  private async load(): Promise<void> {
    const keys = await this.store.list(PREFIX);
    const entries = await Promise.all(
      keys.map(async (key) => {
        const record = await this.store.load(key);
        const state = record?.state as Partial<SummaryState> | undefined;
        if (!record || typeof state?.correct !== 'number' || typeof state.total !== 'number') {
          return undefined;
        }
        const summary: PracticeSummary = {
          correct: state.correct,
          total: state.total,
          lastAt: record.attempts.at(-1)?.at ?? record.updatedAt,
        };
        return [key.slice(PREFIX.length), summary] as const;
      }),
    );
    this.local.set(new Map(entries.filter((e) => e !== undefined)));
    this.outbox.set(await loadList<SyncAttempt>(this.store, OUTBOX_KEY));
    const cached = await loadList<SyncSummary>(this.store, REMOTE_KEY);
    if (cached.length > 0) {
      this.remote.set(toMap(cached));
      this.syncState.set('offline');
    }
  }

  /** Re-reads the clock and pulls the latest totals (another device may have practised). */
  refreshNow(): void {
    this.now.set(new Date());
    void this.syncNow();
  }

  summary(kind: PracticeKind, id: string): PracticeSummary | undefined {
    return this.summaries().get(`${kind}:${id}`);
  }

  status(kind: PracticeKind, id: string): TileStatus | undefined {
    return tileStatus(this.summary(kind, id), this.now());
  }

  /**
   * Counts one attempt. `instance` identifies the concrete question (seed,
   * level); a question already counted is not counted again, so reloading it
   * cannot inflate the score. The server applies the same rule across devices.
   */
  async record(kind: PracticeKind, id: string, instance: string, correct: boolean): Promise<void> {
    await this.loading;
    const item = `${kind}:${id}`;
    const key = PREFIX + item;
    const previous = await this.store.load(key);
    if (previous?.attempts.some((a) => a.note === instance)) return;

    const state = previous?.state as Partial<SummaryState> | undefined;
    const at = new Date().toISOString();
    const next: SummaryState = {
      correct: (typeof state?.correct === 'number' ? state.correct : 0) + (correct ? 1 : 0),
      total: (typeof state?.total === 'number' ? state.total : 0) + 1,
    };
    const attempt: AttemptRecord = { at, correct, note: instance };
    await this.store.save(key, {
      key,
      updatedAt: at,
      attempts: [...(previous?.attempts ?? []), attempt].slice(-MAX_STORED_ATTEMPTS),
      state: next,
    });
    this.local.update((map) => new Map(map).set(item, { ...next, lastAt: at }));

    this.outbox.update((list) => [...list, { item, instance, at, correct }].slice(-MAX_OUTBOX));
    await saveList(this.store, OUTBOX_KEY, this.outbox());
    this.now.set(new Date());
    await this.syncNow();
  }

  /** Sends queued attempts and pulls the totals; one request at a time. */
  async syncNow(): Promise<void> {
    if (this.syncing) {
      this.syncAgain = true;
      return this.syncing;
    }
    this.syncing = this.runSync().finally(() => (this.syncing = undefined));
    await this.syncing;
    if (this.syncAgain) {
      this.syncAgain = false;
      await this.syncNow();
    }
  }

  private async runSync(): Promise<void> {
    await this.loading;
    const sent = this.outbox();
    const result = await this.sync.push(sent);
    if (result.status === 'ok') {
      const done = new Set(sent);
      this.outbox.update((list) => list.filter((a) => !done.has(a)));
      this.remote.set(toMap(result.items));
      this.syncState.set('synced');
      await saveList(this.store, OUTBOX_KEY, this.outbox());
      await saveList(this.store, REMOTE_KEY, result.items);
    } else if (result.status === 'signed-out') {
      this.syncState.set('signed-out');
    } else {
      this.syncState.set(this.remote() ? 'offline' : 'local');
    }
  }
}

function toMap(items: readonly SyncSummary[]): ReadonlyMap<string, PracticeSummary> {
  return new Map(
    items.map((s) => [s.item, { correct: s.correct, total: s.total, lastAt: s.lastAt }]),
  );
}

async function loadList<T>(store: ProgressStore, key: string): Promise<T[]> {
  const items = ((await store.load(key))?.state as { items?: unknown } | undefined)?.items;
  return Array.isArray(items) ? (items as T[]) : [];
}

async function saveList(
  store: ProgressStore,
  key: string,
  items: readonly unknown[],
): Promise<void> {
  await store.save(key, {
    key,
    updatedAt: new Date().toISOString(),
    attempts: [],
    state: { items },
  });
}
