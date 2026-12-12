import { describe, expect, it } from 'vitest';
import * as P from '../logic/prop';
import { LEVELS, levelsOf, makeTask, TASK_GENERATORS } from './index';
import type { Block } from './model';

const texts = (blocks: readonly Block[]): string[] =>
  blocks.flatMap((b) =>
    b.kind === 'text'
      ? [b.text]
      : b.kind === 'math'
        ? [`$${b.tex}$`]
        : b.kind === 'chain'
          ? b.lines.flatMap((l) => [`$${l.tex}$`, l.why ?? ''])
          : b.kind === 'table'
            ? [...b.head, ...b.rows.flat()]
            : [],
  );

describe('task generators', () => {
  for (const g of TASK_GENERATORS) {
    it(`${g.id} is deterministic and well-formed for many seeds and all levels`, () => {
      for (const { id: level } of levelsOf(g))
        for (let seed = 1; seed <= 25; seed++) {
          const t = makeTask(g.id, seed, level);
          expect(t.level).toBe(level);
          expect(makeTask(g.id, seed, level)).toEqual(t);
          expect(t.parts.length).toBeGreaterThan(0);
          for (const part of t.parts) {
            expect(part.solution.length).toBeGreaterThan(0);
            for (const s of texts([...t.intro, ...part.prompt, ...part.solution])) {
              expect((s.match(/\$/g) ?? []).length % 2, `${g.id} ${level} #${seed}: ${s}`).toBe(0);
              expect(s).not.toMatch(/undefined|NaN|\[object/);
            }
          }
        }
    });
  }

  it('different seeds give different tasks', () => {
    for (const g of TASK_GENERATORS) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 20; seed++)
        seen.add(
          JSON.stringify(makeTask(g.id, seed).intro) +
            JSON.stringify(makeTask(g.id, seed).parts.map((p) => p.prompt)),
        );
      expect(seen.size, g.id).toBeGreaterThan(12);
    }
  });

  it('levels scale the size of the task', () => {
    const weight = (id: string, level: (typeof LEVELS)[number]['id']) => {
      let total = 0;
      for (let seed = 1; seed <= 12; seed++)
        total += JSON.stringify(makeTask(id, seed, level).parts.map((p) => p.solution)).length;
      return total;
    };
    for (const g of TASK_GENERATORS) {
      expect(weight(g.id, 'very-easy'), g.id).toBeLessThan(weight(g.id, 'medium'));
      expect(weight(g.id, 'medium'), g.id).toBeLessThan(weight(g.id, 'hard'));
    }
  });

  it('exam-level calculus derivations need at most 5 rule applications', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const t = makeTask('calculus-derivation', seed, 'medium');
      const sol = t.parts[0].solution[1];
      const rows = sol.kind === 'table' ? sol.rows : [];
      const applications = rows.filter((r) => !r[2].includes('in $M$')).length;
      expect(applications, `seed ${seed}`).toBeLessThanOrEqual(5);
      expect(applications).toBeGreaterThanOrEqual(3);
    }
  });

  it('exam-level resolution formulas need only short CNF conversions', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const t = makeTask('resolution-proof', seed, 'medium');
      for (const b of t.parts[0].solution)
        if (b.kind === 'chain') expect(b.lines.length, `seed ${seed}`).toBeLessThanOrEqual(4);
    }
  });

  it('number-theory tasks never require the extended Euclidean algorithm', () => {
    for (const id of ['modular-arithmetic', 'crt-system', 'rsa-dh'])
      for (const { id: level } of LEVELS)
        for (let seed = 1; seed <= 20; seed++) {
          const s = JSON.stringify(makeTask(id, seed, level));
          expect(s, `${id} ${level} #${seed}`).not.toMatch(/Euclid/);
        }
  });

  it('resolution levels are clearly separated by the number of steps', () => {
    const steps = (level: 'very-easy' | 'medium' | 'hard') =>
      Array.from({ length: 30 }, (_, i) => {
        const b = makeTask('resolution-proof', i + 1, level).parts[1].solution[0];
        return b.kind === 'table' ? b.rows.length : 0;
      });
    expect(Math.max(...steps('very-easy'))).toBeLessThanOrEqual(3);
    expect(Math.min(...steps('medium'))).toBeGreaterThanOrEqual(3);
    expect(Math.max(...steps('medium'))).toBeLessThanOrEqual(5);
    expect(Math.min(...steps('hard'))).toBeGreaterThanOrEqual(6);
  });

  it('resolution also asks to prove a statement F ⊨ G written with implications', () => {
    const statements = Array.from({ length: 40 }, (_, i) =>
      makeTask('resolution-proof', i + 1, 'medium'),
    )
      .map((t) => t.intro)
      .filter((b) => b[0].kind === 'text' && b[0].text.includes('following statement'));
    expect(statements.length).toBeGreaterThan(3);
    const tex = statements.map((b) => (b[1].kind === 'math' ? b[1].tex : ''));
    expect(tex.every((t) => t.includes('\\models'))).toBe(true);
    expect(tex.some((t) => t.includes('\\rightarrow'))).toBe(true);
  });

  it('every generator offers Easy, Exam level, Impossible', () => {
    for (const g of TASK_GENERATORS)
      expect(levelsOf(g).map((l) => l.label)).toEqual(['Easy', 'Exam level', 'Impossible']);
  });

  it('resolution offers Easy, Exam level, Impossible', () => {
    const g = TASK_GENERATORS.find((x) => x.id === 'resolution-proof');
    expect(g && levelsOf(g).map((l) => l.label)).toEqual(['Easy', 'Exam level', 'Impossible']);
  });

  it('never produces degenerate RSA instances', () => {
    for (const { id: level } of LEVELS)
      for (let seed = 1; seed <= 30; seed++) {
        const t = makeTask('rsa-dh', seed, level);
        if (t.parts.length < 2) continue;
        const m = /message \$m = (\d+)\$/.exec(JSON.stringify(t.parts[1].prompt))?.[1];
        const c = /So \$c = (\d+)\$/.exec(JSON.stringify(t.parts[1].solution))?.[1];
        expect(m).toBeDefined();
        expect(c, `rsa ${level} #${seed}`).not.toBe(m);
      }
  });
});

describe('CNF transformation', () => {
  it('produces an equivalent CNF', () => {
    for (const src of ['¬((A ∧ ¬B) ∨ (B ∧ C)) ∨ D', '(A → B) ↔ C', '¬(A → (B ∨ ¬C))', 'A ↔ ¬A']) {
      const r = P.parseFormula(src);
      if (!r.ok) throw new Error(src);
      const steps = P.cnfSteps(r.formula);
      const last = steps[steps.length - 1].formula;
      expect(P.equivalent(r.formula, last).holds, src).toBe(true);
      expect(last.kind === 'const' || P.asCnf(last) !== undefined, src).toBe(true);
      // Every intermediate step is equivalent to the original, too.
      for (const s of steps) expect(P.equivalent(r.formula, s.formula).holds, src).toBe(true);
    }
  });

  it('applies one law per step, as in Example 6.15', () => {
    const r = P.parseFormula('¬((A ∧ ¬B) ∨ (B ∧ C)) ∨ D');
    if (!r.ok) throw new Error('parse');
    const whys = P.cnfSteps(r.formula)
      .slice(1)
      .map((s) => s.why);
    expect(whys.every((w) => !w.includes('))'))).toBe(true);
    expect(whys.filter((w) => w.startsWith('de Morgan')).length).toBeGreaterThanOrEqual(2);
    expect(whys.some((w) => w.startsWith('distributive'))).toBe(true);
  });

  it('drops absorbed clauses', () => {
    const r = P.parseFormula('(¬A ∨ C) ∧ (¬A ∨ ¬B ∨ C)');
    if (!r.ok) throw new Error('parse');
    expect(P.clauseSetOf(r.formula)).toEqual([['¬A', 'C']]);
  });
});
