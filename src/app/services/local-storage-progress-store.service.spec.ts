import { TestBed } from '@angular/core/testing';
import { LocalStorageProgressStore } from './local-storage-progress-store.service';
import type { ProgressRecord } from './progress-store';

function record(key: string, correct: boolean): ProgressRecord {
  return {
    key,
    updatedAt: '2026-09-14T10:00:00.000Z',
    attempts: [{ at: '2026-09-14T10:00:00.000Z', correct }],
    state: { cells: [0, 1] },
  };
}

describe('LocalStorageProgressStore', () => {
  let store: LocalStorageProgressStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(LocalStorageProgressStore);
  });

  afterEach(() => localStorage.clear());

  it('round-trips a record', async () => {
    await store.save('prober:transitive-only', record('prober:transitive-only', true));
    await expect(store.load('prober:transitive-only')).resolves.toEqual(
      record('prober:transitive-only', true),
    );
  });

  it('returns undefined for an unknown key', async () => {
    await expect(store.load('prober:never-attempted')).resolves.toBeUndefined();
  });

  it('namespaces and versions the physical key', async () => {
    await store.save('atlas:subset', record('atlas:subset', true));
    expect(localStorage.getItem('discpass:v1:atlas:subset')).not.toBeNull();
    expect(localStorage.getItem('atlas:subset')).toBeNull();
  });

  it('lists logical keys under a prefix, sorted', async () => {
    await store.save('prober:b', record('prober:b', true));
    await store.save('prober:a', record('prober:a', false));
    await store.save('atlas:a', record('atlas:a', true));

    await expect(store.list('prober:')).resolves.toEqual(['prober:a', 'prober:b']);
  });

  it('drops a corrupt entry instead of failing the feature', async () => {
    localStorage.setItem('discpass:v1:prober:broken', '{not json');
    await expect(store.load('prober:broken')).resolves.toBeUndefined();
    expect(localStorage.getItem('discpass:v1:prober:broken')).toBeNull();
  });

  it('rejects a record missing the fields the schema requires', async () => {
    localStorage.setItem('discpass:v1:prober:partial', JSON.stringify({ updatedAt: 12 }));
    await expect(store.load('prober:partial')).resolves.toBeUndefined();
  });

  it('clears only its own namespace', async () => {
    await store.save('prober:a', record('prober:a', true));
    localStorage.setItem('unrelated', 'keep me');

    await store.clear();

    expect(await store.list('')).toEqual([]);
    expect(localStorage.getItem('unrelated')).toBe('keep me');
  });
});
