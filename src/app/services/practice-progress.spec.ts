import { TestBed } from '@angular/core/testing';
import { LocalStorageProgressStore } from './local-storage-progress-store.service';
import {
  PRACTICE_SYNC,
  type PracticeSyncClient,
  type SyncAttempt,
  type SyncResult,
} from './notizen-sync';
import { PracticeProgress, STALE_AFTER_DAYS, tileStatus, withPending } from './practice-progress';
import { PROGRESS_STORE } from './progress-store';

const DAY = 24 * 60 * 60 * 1000;

describe('tileStatus', () => {
  const now = new Date('2026-12-16T12:00:00.000Z');

  it('is undefined for an item never practised', () => {
    expect(tileStatus(undefined, now)).toBeUndefined();
    expect(tileStatus({ correct: 0, total: 0, lastAt: now.toISOString() }, now)).toBeUndefined();
  });

  it('gives the share of correct answers', () => {
    const s = tileStatus({ correct: 3, total: 4, lastAt: now.toISOString() }, now);
    expect(s).toMatchObject({ correct: 3, total: 4, ratio: 0.75, stale: false });
  });

  it(`turns stale after ${STALE_AFTER_DAYS} days without practice`, () => {
    const justFresh = new Date(now.getTime() - (STALE_AFTER_DAYS * DAY - 1)).toISOString();
    const week = new Date(now.getTime() - STALE_AFTER_DAYS * DAY).toISOString();
    expect(tileStatus({ correct: 1, total: 1, lastAt: justFresh }, now)?.stale).toBe(false);
    expect(tileStatus({ correct: 1, total: 1, lastAt: week }, now)?.stale).toBe(true);
  });
});

/** In-memory stand-in for the Notizen server. */
class FakeServer implements PracticeSyncClient {
  mode: SyncResult['status'] = 'unavailable';
  readonly rows = new Map<string, SyncAttempt>();
  calls = 0;

  async push(attempts: readonly SyncAttempt[]): Promise<SyncResult> {
    this.calls++;
    if (this.mode !== 'ok') return { status: this.mode } as SyncResult;
    for (const a of attempts) {
      const k = `${a.item}|${a.instance}`;
      if (!this.rows.has(k)) this.rows.set(k, a);
    }
    const by = new Map<string, { item: string; correct: number; total: number; lastAt: string }>();
    for (const a of this.rows.values()) {
      const s = by.get(a.item) ?? { item: a.item, correct: 0, total: 0, lastAt: '' };
      by.set(a.item, {
        item: a.item,
        correct: s.correct + (a.correct ? 1 : 0),
        total: s.total + 1,
        lastAt: s.lastAt > a.at ? s.lastAt : a.at,
      });
    }
    return { status: 'ok', items: [...by.values()] };
  }
}

function setup(server: FakeServer): PracticeProgress {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      { provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore },
      { provide: PRACTICE_SYNC, useValue: server },
    ],
  });
  return TestBed.inject(PracticeProgress);
}

describe('withPending', () => {
  it('adds queued attempts to the server totals', () => {
    const remote = new Map([
      ['drill:gcd', { correct: 1, total: 2, lastAt: '2026-12-01T00:00:00Z' }],
    ]);
    const merged = withPending(remote, [
      { item: 'drill:gcd', instance: 'seed:9', at: '2026-12-02T00:00:00Z', correct: true },
      { item: 'drill:phi', instance: 'seed:1', at: '2026-12-03T00:00:00Z', correct: false },
    ]);
    expect(merged.get('drill:gcd')).toEqual({
      correct: 2,
      total: 3,
      lastAt: '2026-12-02T00:00:00Z',
    });
    expect(merged.get('drill:phi')).toEqual({
      correct: 0,
      total: 1,
      lastAt: '2026-12-03T00:00:00Z',
    });
  });
});

describe('PracticeProgress', () => {
  let server: FakeServer;

  beforeEach(() => {
    localStorage.clear();
    server = new FakeServer();
    TestBed.configureTestingModule({
      providers: [
        { provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore },
        { provide: PRACTICE_SYNC, useValue: server },
      ],
    });
  });

  afterEach(() => localStorage.clear());

  it('counts attempts per item with their date', async () => {
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('drill', 'gcd', 'seed:1', true);
    await progress.record('drill', 'gcd', 'seed:2', false);
    await progress.record('drill', 'gcd', 'seed:3', true);

    const s = progress.status('drill', 'gcd');
    expect(s).toMatchObject({ correct: 2, total: 3, stale: false });
    expect(progress.status('drill', 'phi')).toBeUndefined();
    expect(progress.status('task', 'gcd')).toBeUndefined();
  });

  it('does not count the same question twice', async () => {
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('drill', 'gcd', 'seed:7', true);
    await progress.record('drill', 'gcd', 'seed:8', true);
    await progress.record('drill', 'gcd', 'seed:7', false);
    expect(progress.status('drill', 'gcd')?.total).toBe(2);
  });

  it('survives a reload', async () => {
    await TestBed.inject(PracticeProgress).record('task', 'hasse', 'seed:5:medium', false);

    const reloaded = setup(server);
    await reloaded.record('task', 'other', 'seed:1:easy', true); // waits for the initial load

    expect(reloaded.status('task', 'hasse')).toMatchObject({ correct: 0, total: 1 });
  });

  it('stays local without a server', async () => {
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('drill', 'gcd', 'seed:1', true);
    expect(progress.syncState()).toBe('local');
    expect(progress.status('drill', 'gcd')).toMatchObject({ correct: 1, total: 1 });
  });

  it('shows the server totals of all devices once synced', async () => {
    server.mode = 'ok';
    server.rows.set('drill:gcd|seed:100', {
      item: 'drill:gcd',
      instance: 'seed:100',
      at: '2026-12-10T08:00:00.000Z',
      correct: false,
    });
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('drill', 'gcd', 'seed:1', true);

    expect(progress.syncState()).toBe('synced');
    expect(progress.status('drill', 'gcd')).toMatchObject({ correct: 1, total: 2 });
    expect(server.rows.size).toBe(2);
  });

  it('queues answers while signed out and uploads them after sign-in', async () => {
    server.mode = 'signed-out';
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('task', 'hasse', 'seed:5:medium', true);
    await progress.record('task', 'hasse', 'seed:6:medium', false);
    expect(progress.syncState()).toBe('signed-out');
    expect(server.rows.size).toBe(0);

    server.mode = 'ok';
    const reloaded = setup(server);
    await reloaded.syncNow();
    expect(reloaded.syncState()).toBe('synced');
    expect(server.rows.size).toBe(2);
    expect(reloaded.status('task', 'hasse')).toMatchObject({ correct: 1, total: 2 });

    await reloaded.syncNow();
    expect(server.rows.size).toBe(2);
  });

  it('keeps counting offline on top of the last server totals', async () => {
    server.mode = 'ok';
    await TestBed.inject(PracticeProgress).record('drill', 'phi', 'seed:1', true);

    server.mode = 'unavailable';
    const offline = setup(server);
    await offline.record('drill', 'phi', 'seed:2', false);
    expect(offline.syncState()).toBe('offline');
    expect(offline.status('drill', 'phi')).toMatchObject({ correct: 1, total: 2 });
  });
});
