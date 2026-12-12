import { InjectionToken } from '@angular/core';

/**
 * Persistence contract for student progress (ADR-0006).
 *
 * The API is asynchronous even though v1 writes to `localStorage`
 * synchronously, so the future Django-backed implementation is a provider
 * swap rather than a refactor. No feature code may call `localStorage`
 * directly — it goes through an injected `ProgressStore`, which in turn
 * reaches the browser only through `PlatformService` (ADR-0002).
 */

/** Schema version of stored records; bumped only with a migration. */
export const PROGRESS_SCHEMA_VERSION = 'v1';

/**
 * Logical key of a progress record, `<module>:<item>` — for example
 * `prober:transitive-not-reflexive`. Namespacing and versioning of the
 * physical storage key is the store's business, not the caller's.
 */
export type ProgressKey = string;

/** One machine-checked attempt at one item. */
export interface AttemptRecord {
  /** ISO-8601 timestamp; recorded from day one so the future TA dashboard has history. */
  readonly at: string;
  readonly correct: boolean;
  /** Optional short, machine-generated note (e.g. which axiom failed). */
  readonly note?: string;
}

export interface ProgressRecord {
  readonly key: ProgressKey;
  /** ISO-8601 timestamp of the last write. */
  readonly updatedAt: string;
  readonly attempts: readonly AttemptRecord[];
  /** Module-specific snapshot (a relation matrix, a partial derivation). */
  readonly state?: unknown;
}

export interface ProgressStore {
  load(key: ProgressKey): Promise<ProgressRecord | undefined>;
  save(key: ProgressKey, record: ProgressRecord): Promise<void>;
  list(prefix: string): Promise<ProgressKey[]>;
  clear(): Promise<void>;
}

export const PROGRESS_STORE = new InjectionToken<ProgressStore>('ProgressStore');
