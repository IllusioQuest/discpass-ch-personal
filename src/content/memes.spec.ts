import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { MEMES } from './memes';

const texts = MEMES.flatMap((m) => {
  switch (m.kind) {
    case 'nope-yes':
      return [m.nope, m.yes];
    case 'brain':
      return [...m.steps];
    case 'nobody':
      return [m.says];
    case 'versus':
      return [m.expectation, m.reality];
  }
});

describe('memes', () => {
  it('has math that KaTeX can render', () => {
    for (const t of texts) {
      for (const [, tex] of t.matchAll(/\$([^$]+)\$/g)) {
        expect(() => katex.renderToString(tex, { throwOnError: true }), tex).not.toThrow();
      }
    }
  });

  it('gets the arithmetic right', () => {
    expect(3 * 40 - 17 * 7).toBe(1);
    expect((7 * 23) % 40).toBe(1);
    expect(7 ** 2 % 11).toBe(5);
    expect(222 % 10).toBe(2);
    // Z_12^*: the units are 1, 5, 7, 11, and each squares to 1.
    const units = [...Array(12).keys()].filter((a) => gcd(a, 12) === 1);
    expect(units).toEqual([1, 5, 7, 11]);
    for (const a of units) expect((a * a) % 12).toBe(1);
    // Every odd x satisfies x^2 ≡ 1 (mod 8).
    expect([...Array(8).keys()].filter((x) => (x * x) % 8 === 1)).toEqual([1, 3, 5, 7]);
    // (x + 1)^2 = x^2 + 2x + 1 = x^2 + 1 over GF(2): the middle coefficient vanishes.
    expect(2 % 2).toBe(0);
  });
});

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
