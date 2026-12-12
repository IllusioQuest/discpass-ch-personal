import { describe, expect, it } from 'vitest';
import {
  explainModPow,
  extendedEuclid,
  factorize,
  gcd,
  modInverse,
  modPow,
  multiplicativeOrder,
  phi,
  solveCrt,
} from './index';

describe('number theory', () => {
  it('gcd and extended Euclid satisfy Bézout', () => {
    for (const [a, b] of [
      [1188, 954],
      [966, 1081],
      [13, 71],
      [240, 46],
      [0, 5],
    ]) {
      const r = extendedEuclid(a, b);
      expect(r.gcd).toBe(gcd(a, b));
      expect(r.u * a + r.v * b).toBe(r.gcd);
    }
  });

  it('modular inverse', () => {
    expect(modInverse(13, 71)).toBe(11); // 13·11 = 143 = 2·71 + 1
    expect(modInverse(6, 9)).toBeUndefined();
  });

  it('modPow handles huge exponents', () => {
    expect(modPow(3, 63, 14)).toBe(Number(3n ** 63n % 14n));
    expect(modPow(2, 2023n, 17)).toBe(Number(2n ** 2023n % 17n));
    expect(explainModPow(1001, 207n, 63).result).toBe(Number(1001n ** 207n % 63n));
    expect(explainModPow(10, 5n, 4).result).toBe(0);
  });

  it('phi and factorization', () => {
    expect(phi(120)).toBe(32);
    expect(phi(1)).toBe(1);
    expect(phi(72)).toBe(24);
    expect(factorize(360)).toEqual([
      [2, 3],
      [3, 2],
      [5, 1],
    ]);
  });

  it('CRT with coprime and non-coprime moduli', () => {
    const s = solveCrt([2, 4, 6], [3, 10, 7]);
    expect(s.solvable).toBe(true);
    expect(s.modulus).toBe(210);
    for (const [a, m] of [
      [2, 3],
      [4, 10],
      [6, 7],
    ])
      expect((s.x as number) % m).toBe(a);
    const t = solveCrt([2, 8], [15, 12]);
    expect(t.solvable).toBe(true);
    expect(t.modulus).toBe(60);
    expect(solveCrt([1, 2], [4, 6]).solvable).toBe(false);
  });

  it('multiplicative order', () => {
    expect(multiplicativeOrder(2, 7)).toBe(3);
    expect(multiplicativeOrder(3, 7)).toBe(6);
    expect(multiplicativeOrder(2, 4)).toBeUndefined();
  });
});
