import { inject, Service, signal } from '@angular/core';
import { PROGRESS_STORE, type AttemptRecord } from './progress-store';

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

/**
 * Per-item practice history (short questions and exam-style tasks), persisted
 * through the ProgressStore (ADR-0006). Each attempt keeps its date; the
 * running totals live in the record's state so long histories stay small.
 *
 * Short questions are machine-checked; exam-style tasks are the student's own
 * report ("I solved it" / "Not yet"), never a verdict of the site.
 */
@Service()
export class PracticeProgress {
  private readonly store = inject(PROGRESS_STORE);
  private readonly summaries = signal<ReadonlyMap<string, PracticeSummary>>(new Map());
  private readonly loading: Promise<void>;

  /** The moment tiles are judged against; refreshed on {@link refreshNow}. */
  readonly now = signal(new Date());

  constructor() {
    this.loading = this.load();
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
    this.summaries.set(new Map(entries.filter((e) => e !== undefined)));
  }

  refreshNow(): void {
    this.now.set(new Date());
  }

  summary(kind: PracticeKind, id: string): PracticeSummary | undefined {
    return this.summaries().get(`${kind}:${id}`);
  }

  status(kind: PracticeKind, id: string): TileStatus | undefined {
    return tileStatus(this.summary(kind, id), this.now());
  }

  /**
   * Counts one attempt. `instance` identifies the concrete question (seed,
   * level); an instance already counted last time is not counted twice, so a
   * reload of the same question cannot inflate the score.
   */
  async record(kind: PracticeKind, id: string, instance: string, correct: boolean): Promise<void> {
    await this.loading;
    const key = `${PREFIX}${kind}:${id}`;
    const previous = await this.store.load(key);
    if (previous?.attempts.at(-1)?.note === instance) return;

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
    this.summaries.update((map) => new Map(map).set(`${kind}:${id}`, { ...next, lastAt: at }));
    this.refreshNow();
  }
}
