import { inject, Service } from '@angular/core';
import { PlatformService } from './platform.service';
import {
  PROGRESS_SCHEMA_VERSION,
  type ProgressKey,
  type ProgressRecord,
  type ProgressStore,
} from './progress-store';

/** Physical key prefix: `discpass:v1:` + the logical key. */
const STORAGE_PREFIX = `discpass:${PROGRESS_SCHEMA_VERSION}:`;

/**
 * v1 `ProgressStore` (ADR-0006): namespaced, versioned `localStorage`, reached
 * only through `PlatformService`. Progress is per-browser until the backend
 * exists — the UI says so where it matters.
 */
@Service()
export class LocalStorageProgressStore implements ProgressStore {
  private readonly platform = inject(PlatformService);

  /** False when the browser refuses storage; callers may warn the student. */
  get isPersistent(): boolean {
    return this.platform.isStorageAvailable;
  }

  async load(key: ProgressKey): Promise<ProgressRecord | undefined> {
    const raw = this.platform.readItem(STORAGE_PREFIX + key);
    if (raw === null) {
      return undefined;
    }
    const parsed = parseRecord(raw, key);
    if (parsed === undefined) {
      // A corrupt entry is dropped rather than allowed to break the feature.
      this.platform.removeItem(STORAGE_PREFIX + key);
    }
    return parsed;
  }

  async save(key: ProgressKey, record: ProgressRecord): Promise<void> {
    this.platform.writeItem(STORAGE_PREFIX + key, JSON.stringify({ ...record, key }));
  }

  async list(prefix: string): Promise<ProgressKey[]> {
    return this.platform
      .itemKeys(STORAGE_PREFIX + prefix)
      .map((key) => key.slice(STORAGE_PREFIX.length))
      .sort();
  }

  async clear(): Promise<void> {
    for (const key of this.platform.itemKeys(STORAGE_PREFIX)) {
      this.platform.removeItem(key);
    }
  }
}

function parseRecord(raw: string, key: ProgressKey): ProgressRecord | undefined {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  const candidate = value as Partial<ProgressRecord>;
  if (typeof candidate.updatedAt !== 'string' || !Array.isArray(candidate.attempts)) {
    return undefined;
  }

  return {
    key,
    updatedAt: candidate.updatedAt,
    attempts: candidate.attempts.filter(isAttempt),
    state: candidate.state,
  };
}

function isAttempt(value: unknown): value is AttemptLike {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<AttemptLike>;
  return typeof candidate.at === 'string' && typeof candidate.correct === 'boolean';
}

interface AttemptLike {
  at: string;
  correct: boolean;
  note?: string;
}
