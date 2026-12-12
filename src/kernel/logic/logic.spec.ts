import { describe, expect, it } from 'vitest';
import { freeVariables, parsePredicate, variableOccurrences } from './pred';
import {
  asCnf,
  asDnf,
  canonicalCnf,
  checkResolutionStep,
  clausesOf,
  entails,
  equivalent,
  parseClause,
  parseFormula,
  refute,
  tautology,
  type Formula,
} from './prop';

const f = (s: string): Formula => {
  const r = parseFormula(s);
  if (!r.ok) throw new Error(r.error);
  return r.formula;
};

describe('propositional logic', () => {
  it('parses with the right precedence', () => {
    expect(equivalent(f('A -> B -> C'), f('A -> (B -> C)')).holds).toBe(true);
    expect(equivalent(f('¬A ∧ B ∨ C'), f('((¬A) ∧ B) ∨ C')).holds).toBe(true);
    expect(parseFormula('A ∧').ok).toBe(false);
    expect(parseFormula('(A or B').ok).toBe(false);
  });

  it('decides tautologies and consequences with witnesses', () => {
    expect(tautology(f('A → (¬A → B)')).holds).toBe(true);
    expect(entails([f('A'), f('A → B')], f('B')).holds).toBe(true);
    const r = entails([f('A → B')], f('¬A → ¬B'));
    expect(r.holds).toBe(false);
    if (!r.holds) expect([r.witness.get('A'), r.witness.get('B')]).toEqual([false, true]);
  });

  it('recognizes CNF/DNF', () => {
    expect(asCnf(f('(A ∨ ¬B) ∧ C'))).toBeDefined();
    expect(asCnf(f('A ∨ (B ∧ C)'))).toBeUndefined();
    expect(asDnf(f('A ∨ (B ∧ C)'))).toBeDefined();
    expect(asCnf(f('A ∧ B'))).toBeDefined();
    expect(asDnf(f('A ∧ B'))).toBeDefined();
    expect(asCnf(f('¬(A ∨ B)'))).toBeUndefined();
    const g = f('(A → B) ∧ ¬C');
    expect(
      equivalent(
        g,
        f(
          canonicalCnf(g)
            .replace(/\\neg /g, '¬')
            .replace(/\\vee/g, '∨')
            .replace(/\\wedge/g, '∧'),
        ),
      ).holds,
    ).toBe(true);
  });

  it('checks resolution steps and explains errors', () => {
    const k1 = parseClause('{A, B}')!;
    const k2 = parseClause('{¬A, ¬B}')!;
    const bad = checkResolutionStep(k1, k2, []);
    expect(bad.holds).toBe(false);
    if (!bad.holds) expect(bad.witness.reason).toBe('two-pairs-at-once');
    expect(
      checkResolutionStep(parseClause('{A, ¬B}')!, parseClause('{B, C}')!, parseClause('{A, C}')!)
        .holds,
    ).toBe(true);
    expect(checkResolutionStep(parseClause('{A}')!, parseClause('{B}')!, []).holds).toBe(false);
  });

  it('finds refutations of unsatisfiable clause sets', () => {
    const cnf = f('(A ∨ B ∨ ¬C) ∧ C ∧ (¬A ∨ ¬C ∨ B) ∧ ¬B ∧ (A ∨ ¬B)');
    const proof = refute(clausesOf(cnf)!);
    expect(proof).toBeDefined();
    expect(refute(clausesOf(f('(A ∨ B) ∧ ¬A'))!)).toBeUndefined();
  });
});

describe('predicate logic', () => {
  it('finds free variables', () => {
    const r = parsePredicate('∀x P(f(x), y) ∧ ∃y Q(x, g(y))');
    expect(r.ok).toBe(true);
    if (r.ok) expect(freeVariables(r.formula)).toEqual(['x', 'y']);
    const s = parsePredicate('∃x (P(x, x) → ∀y P(x, y))');
    if (s.ok) expect(freeVariables(s.formula)).toEqual([]);
    const t = parsePredicate('Q(x) ∧ ∀x (P(f(f(y))) ∨ ∃y Q(y))');
    if (t.ok) {
      expect(freeVariables(t.formula)).toEqual(['x', 'y']);
      expect(variableOccurrences(t.formula).filter((o) => o.free).length).toBe(2);
    }
    expect(parsePredicate('∀x P(x').ok).toBe(false);
  });
});
