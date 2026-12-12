import { inject, Service, signal } from '@angular/core';
import { PROGRESS_STORE } from './progress-store';

/** Self-assessment per task type: 0 = not rated, 1 = can't do it, 2 = shaky, 3 = confident. */
export type ConfidenceLevel = 0 | 1 | 2 | 3;

const PREFIX = 'tasks:';

/**
 * The student's own rating of each task type, persisted through the
 * ProgressStore (ADR-0006). This is self-assessment, not a verdict — the
 * site never judges free-form answers.
 */
@Service()
export class Confidence {
  private readonly store = inject(PROGRESS_STORE);
  private readonly levels = signal<ReadonlyMap<string, ConfidenceLevel>>(new Map());
  private loaded = false;

  /** Reactive map type id → level. */
  readonly all = this.levels.asReadonly();

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    const keys = await this.store.list(PREFIX);
    const entries = await Promise.all(
      keys.map(async (key) => {
        const record = await this.store.load(key);
        const level = (record?.state as { level?: unknown } | undefined)?.level;
        return [
          key.slice(PREFIX.length),
          typeof level === 'number' ? (level as ConfidenceLevel) : 0,
        ] as const;
      }),
    );
    this.levels.set(new Map(entries));
  }

  level(typeId: string): ConfidenceLevel {
    return this.levels().get(typeId) ?? 0;
  }

  async set(typeId: string, level: ConfidenceLevel): Promise<void> {
    this.levels.update((map) => new Map(map).set(typeId, level));
    await this.store.save(PREFIX + typeId, {
      key: PREFIX + typeId,
      updatedAt: new Date().toISOString(),
      attempts: [],
      state: { level },
    });
  }

  async reset(): Promise<void> {
    const keys = await this.store.list(PREFIX);
    for (const key of keys) {
      await this.store.save(key, {
        key,
        updatedAt: new Date().toISOString(),
        attempts: [],
        state: { level: 0 },
      });
    }
    this.levels.set(new Map());
  }
}
