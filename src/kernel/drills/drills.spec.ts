import { describe, expect, it } from 'vitest';
import { DRILLS, makeExercise } from './index';

describe('drills', () => {
  it.each(DRILLS.map((d) => [d.id] as const))(
    '%s: generated answers pass their own checker',
    (id) => {
      for (let seed = 1; seed <= 60; seed++) {
        const ex = makeExercise(id, seed);
        const fb = ex.check(ex.answer);
        expect(fb.correct, `${id} seed ${seed}: ${ex.answer} → ${fb.message}`).toBe(true);
        expect(ex.solution.length).toBeGreaterThan(0);
      }
    },
  );

  it('is deterministic per seed', () => {
    for (const d of DRILLS) {
      expect(makeExercise(d.id, 42).display).toBe(makeExercise(d.id, 42).display);
      expect(makeExercise(d.id, 42).prompt).toBe(makeExercise(d.id, 42).prompt);
    }
  });

  it('rejects garbage gracefully', () => {
    for (const d of DRILLS) {
      const fb = makeExercise(d.id, 7).check('%%%');
      expect(fb.correct).toBe(false);
    }
  });
});
