import { describe, expect, it } from 'vitest';
import { all, fails, holds, isFailure, type Verdict } from './verdict';

describe('Verdict', () => {
  it('holds() carries no witness', () => {
    expect(holds()).toEqual({ holds: true });
  });

  it('fails() carries the witness verbatim', () => {
    const witness = { pair: [0, 1] as const };
    expect(fails(witness)).toEqual({ holds: false, witness });
  });

  it('isFailure narrows to the witness branch', () => {
    const verdict: Verdict<string> = fails('a R b but not b R a');
    expect(isFailure(verdict)).toBe(true);
    if (isFailure(verdict)) {
      expect(verdict.witness).toBe('a R b but not b R a');
    }
  });

  it('all() returns the first failure, preserving checker order', () => {
    expect(all([holds<string>(), fails('second'), fails('third')])).toEqual({
      holds: false,
      witness: 'second',
    });
  });

  it('all() holds on an empty or all-holding sequence', () => {
    expect(all<string>([])).toEqual({ holds: true });
    expect(all([holds<string>(), holds<string>()])).toEqual({ holds: true });
  });
});
