import { describe, expect, it } from 'vitest';
import {
  classes,
  compose,
  covers,
  divisibility,
  fromPairs,
  lattice,
  lub,
  maximal,
  power,
  properties,
  toPairs,
  transitiveClosure,
} from './index';

describe('relations', () => {
  it('composes first ρ then σ', () => {
    const r = fromPairs(3, [[0, 1]]);
    const s = fromPairs(3, [[1, 2]]);
    expect(toPairs(compose(r, s))).toEqual([[0, 2]]);
    expect(toPairs(compose(s, r))).toEqual([]);
  });

  it('computes powers and closure (no reflexive part)', () => {
    const r = fromPairs(4, [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 3],
    ]);
    expect(toPairs(power(r, 3))).toEqual([
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
    const c = transitiveClosure(
      fromPairs(3, [
        [0, 1],
        [1, 2],
      ]),
    );
    expect(c[0][0]).toBe(false);
    expect(c[0][2]).toBe(true);
  });

  it('reports witnesses', () => {
    const p = properties(
      fromPairs(3, [
        [0, 1],
        [1, 0],
      ]),
    );
    expect(p.transitive.holds).toBe(false);
    if (!p.transitive.holds) expect(p.transitive.witness).toEqual([0, 1, 0]);
    expect(p.reflexive.holds).toBe(false);
  });

  it('handles divisibility posets', () => {
    const values = [1, 2, 3, 4, 6, 12, 17];
    const d = divisibility(values);
    const p = properties(d);
    expect(p.partialOrder).toBe(true);
    expect(p.totalOrder).toBe(false);
    expect(covers(d).length).toBe(8); // 1→2,1→3,1→17,2→4,2→6,3→6,4→12,6→12
    expect(
      maximal(d)
        .map((i) => values[i])
        .sort((a, b) => a - b),
    ).toEqual([12, 17]);
    expect(lattice(d).holds).toBe(false);
    const v2 = [2, 3, 4, 5, 6, 7, 8, 9];
    expect(lattice(divisibility(v2)).holds).toBe(false);
    const l = [1, 2, 3, 4, 6, 8, 12, 24];
    expect(lattice(divisibility(l)).holds).toBe(true);
    expect(l[lub(divisibility(l), [1, 2]) as number]).toBe(6); // join of 2 and 3
  });

  it('equivalence classes', () => {
    const e = fromPairs(4, [
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
      [0, 1],
      [1, 0],
    ]);
    expect(classes(e)).toEqual([[0, 1], [2], [3]]);
  });
});
