import { TestBed } from '@angular/core/testing';
import { LocalStorageProgressStore } from './local-storage-progress-store.service';
import { PracticeProgress, STALE_AFTER_DAYS, tileStatus } from './practice-progress';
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

describe('PracticeProgress', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore }],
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

  it('does not count the same question twice in a row', async () => {
    const progress = TestBed.inject(PracticeProgress);
    await progress.record('drill', 'gcd', 'seed:7', true);
    await progress.record('drill', 'gcd', 'seed:7', true);
    expect(progress.status('drill', 'gcd')?.total).toBe(1);
  });

  it('survives a reload', async () => {
    await TestBed.inject(PracticeProgress).record('task', 'hasse', 'seed:5:medium', false);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PROGRESS_STORE, useExisting: LocalStorageProgressStore }],
    });
    const reloaded = TestBed.inject(PracticeProgress);
    await reloaded.record('task', 'other', 'seed:1:easy', true); // waits for the initial load

    expect(reloaded.status('task', 'hasse')).toMatchObject({ correct: 0, total: 1 });
  });
});
