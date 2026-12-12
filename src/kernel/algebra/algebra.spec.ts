import { describe, expect, it } from 'vitest';
import {
  classify,
  directProduct,
  elementOrder,
  minimumDistance,
  quotientUnits,
  s3,
  subgroups,
  zn,
  znStar,
  commutativity,
} from './group';
import {
  divmod,
  factorPoly,
  gcdPoly,
  inverseMod,
  isIrreducible,
  mulMod,
  parsePoly,
  roots,
  toText,
} from './polynomial';

describe('polynomials over Z_p', () => {
  it('parses and prints', () => {
    expect(parsePoly('2x^3 + x - 4', 5)).toEqual([1, 1, 0, 2]);
    expect(parsePoly('x²+1', 3)).toEqual([1, 0, 1]);
    expect(parsePoly('x^2 ++', 3)).toBeUndefined();
    expect(toText([1, 0, 2])).toBe('2x^2 + 1');
  });

  it('divides with remainder', () => {
    const a = [1, 2, 0, 1]; // x^3 + 2x + 1
    const b = [1, 1]; // x + 1
    const { q, r } = divmod(a, b, 5);
    expect(mulMod(q, b, [0, 0, 0, 0, 0, 1], 5).length).toBeGreaterThan(0);
    expect(r).toEqual([3]); // a(-1) = -1 - 2 + 1 = -2 ≡ 3
  });

  it('irreducibility and factorization', () => {
    expect(isIrreducible([1, 1, 0, 1], 2)).toBe(true); // x^3 + x + 1
    expect(isIrreducible([1, 0, 1], 2)).toBe(false); // x^2 + 1 = (x+1)^2
    expect(isIrreducible([1, 1, 1, 1, 1].slice(0, 5), 2)).toBe(true); // x^4+x^3+x^2+x+1 over GF(2)
    const f = factorPoly(parsePoly('x^5 + x^4 + 1', 2) as number[], 2);
    expect(f.factors.map((x) => toText(x)).sort()).toEqual(['x^2 + x + 1', 'x^3 + x + 1']);
    expect(roots([6, 5, 1], 7)).toEqual([4, 5]); // x^2+5x+6 = (x+2)(x+3)
    expect(gcdPoly([1, 1, 1, 1], [3, 1, 0, 2], 5).length).toBeGreaterThan(0);
  });

  it('inverses in F[x]_m', () => {
    const m = [1, 0, 1]; // x^2 + 1 over Z_5 (reducible: 2,3 roots)
    expect(mulMod([4, 1], inverseMod([4, 1], m, 5) as number[], m, 5)).toEqual([1]);
    expect(inverseMod([2, 1], m, 5)).toBeUndefined(); // x+2, root -2=3: 9+1=10≡0
  });
});

describe('finite groups', () => {
  it('classifies Z_n, Z_n^* and products as groups', () => {
    expect(classify(zn(6)).kind).toBe('group');
    expect(classify(znStar(15)).kind).toBe('group');
    expect(classify(directProduct(zn(2), zn(3))).kind).toBe('group');
    expect(classify(quotientUnits([1, 1, 0, 1], 2)).kind).toBe('group');
  });

  it('reports a missing inverse as witness', () => {
    const z6mult = {
      name: 'Z6·',
      op: '\\odot',
      labels: ['0', '1', '2', '3', '4', '5'],
      table: Array.from({ length: 6 }, (_, a) => Array.from({ length: 6 }, (_, b) => (a * b) % 6)),
    };
    const r = classify(z6mult);
    expect(r.kind).toBe('monoid');
    expect(r.failure).toEqual({ axiom: 'inverse', element: 0, neutral: 1 });
  });

  it('counts subgroups', () => {
    expect(subgroups(zn(12), 0).length).toBe(6); // divisors of 12
    expect(subgroups(zn(60), 0).length).toBe(12);
    expect(subgroups(s3(), 0).length).toBe(6);
    expect(subgroups(directProduct(zn(2), zn(2)), 0).length).toBe(5);
  });

  it('orders and commutativity', () => {
    const g = znStar(7);
    expect(Math.max(...g.labels.map((_, a) => elementOrder(g, a, 0)))).toBe(6);
    expect(commutativity(s3()).holds).toBe(false);
  });

  it('minimum distance', () => {
    expect(minimumDistance(['00000', '11100', '00111', '11011'])?.d).toBe(3);
  });
});

import { operationAlgebra } from './operation';
describe('custom operations', () => {
  it('builds tables and classifies them', () => {
    const g = operationAlgebra('a + b + 1', 5);
    expect(typeof g).not.toBe('string');
    if (typeof g !== 'string') expect(classify(g).kind).toBe('group'); // neutral 4
    const h = operationAlgebra('a*b', 6);
    if (typeof h !== 'string') expect(classify(h).kind).toBe('monoid');
    const k = operationAlgebra('a - b', 4);
    if (typeof k !== 'string') expect(classify(k).kind).toBe('none');
    expect(typeof operationAlgebra('a +', 3)).toBe('string');
    const t = operationAlgebra('2ab', 5);
    if (typeof t !== 'string') expect(t.table[2][3]).toBe(2);
  });
});
