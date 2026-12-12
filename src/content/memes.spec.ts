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
  });
});
