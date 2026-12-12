import { describe, expect, it } from 'vitest';
import { TASK_TYPES } from './exams/task-types';
import { LABS } from './labs';
import { plainText } from './plain-text';

describe('plainText', () => {
  it('turns the TeX of titles into readable Unicode', () => {
    expect(plainText('Compute $\\rho^n$, $\\widehat{\\rho}$, $\\rho^*$, matrices')).toBe(
      'Compute ρ^n, ρ̂, ρ^*, matrices',
    );
    expect(plainText('Prove/disprove $F \\models G$ via semantics')).toBe(
      'Prove/disprove F ⊨ G via semantics',
    );
    expect(plainText('Proof systems $(\\mathcal{S}, \\mathcal{P}, \\tau, \\phi)$')).toBe(
      'Proof systems (S, P, τ, φ)',
    );
    expect(plainText('Groups $\\langle \\mathbb{Z}_m; \\oplus \\rangle$')).toBe('Groups ⟨ℤ_m; ⊕⟩');
  });

  it('leaves no TeX in any task-type or lab title', () => {
    for (const t of [...TASK_TYPES.map((x) => x.title), ...LABS.map((l) => l.title)]) {
      expect(plainText(t), t).not.toMatch(/[\\${}]/);
    }
  });
});
