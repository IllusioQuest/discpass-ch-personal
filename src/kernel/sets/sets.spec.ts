import { describe, expect, it } from 'vitest';
import { cardinality, evaluateSetExpression, key } from './index';

const ev = (s: string) => {
  const r = evaluateSetExpression(s);
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

describe('set expressions', () => {
  it('distinguishes ∅ and {∅}', () => {
    expect(cardinality(ev('∅'))).toBe(0);
    expect(cardinality(ev('{∅}'))).toBe(1);
    expect(cardinality(ev('{∅, ∅}'))).toBe(1);
  });
  it('computes products and power sets', () => {
    expect(cardinality(ev('{1,2} × {1,2,3}'))).toBe(6);
    expect(cardinality(ev('P({{∅}, ∅})'))).toBe(4);
    expect(cardinality(ev('P(P(P(P(∅))))'))).toBe(16);
    expect(cardinality(ev('{1,2} × {(1,2)}'))).toBe(2);
    expect(cardinality(ev('{1} × ∅'))).toBe(0);
  });
  it('handles ∪ ∩ \\ and tuples', () => {
    expect(key(ev('(∅ ∪ {∅}) ∩ {∅, {∅}}'))).toBe('{{}}');
    expect(cardinality(ev('{1,2,3} \\ {2}'))).toBe(2);
    expect(evaluateSetExpression('{1,2').ok).toBe(false);
  });
});
