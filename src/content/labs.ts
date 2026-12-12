/** Catalogue of the interactive labs (rendered by `features/labs`). */
import type { ChapterNumber } from './course/model';

export interface Lab {
  readonly id: string;
  readonly title: string;
  readonly blurb: string;
  readonly chapter: ChapterNumber;
  /** Script sections the lab illustrates. */
  readonly sections: readonly string[];
}

export const LABS: readonly Lab[] = [
  {
    id: 'sets',
    title: 'Set expression evaluator',
    chapter: 3,
    sections: ['3.2'],
    blurb: 'Type expressions with ∅, {…}, 𝒫, ×, ∪, ∩, \\ and see the evaluated set and its size.',
  },
  {
    id: 'relations',
    title: 'Relation explorer',
    chapter: 3,
    sections: ['3.3', '3.4', '3.5'],
    blurb:
      'Toggle a relation matrix; see properties with counterexamples, ρⁿ, ρ*, classes, Hasse diagram and special elements.',
  },
  {
    id: 'countability',
    title: 'Countability: diagonal & pairing',
    chapter: 3,
    sections: ['3.7'],
    blurb: 'Watch Cantor’s diagonal argument defeat any list, and see how ℕ × ℕ is enumerated.',
  },
  {
    id: 'number-theory',
    title: 'Number theory calculator',
    chapter: 4,
    sections: ['4.2', '4.5', '5.3.8'],
    blurb:
      'Extended Euclid tables, inverses, huge powers modulo m with Fermat–Euler steps, CRT systems, φ(n), RSA.',
  },
  {
    id: 'groups',
    title: 'Group explorer',
    chapter: 5,
    sections: ['5.2', '5.3'],
    blurb:
      'Cayley tables of ℤₙ, ℤₙ*, products, S₃ and custom operations; axiom checks with counterexamples, element orders, generators, all subgroups.',
  },
  {
    id: 'fields',
    title: 'Polynomial & finite field workbench',
    chapter: 5,
    sections: ['5.5', '5.6', '5.7', '5.8', '5.9'],
    blurb:
      'Division with remainder, gcd, roots, factorization over ℤₚ; arithmetic in F[x]ₘ₍ₓ₎; code distances.',
  },
  {
    id: 'logic',
    title: 'Propositional logic workbench',
    chapter: 6,
    sections: ['2.3', '6.5'],
    blurb:
      'Truth tables, CNF/DNF, equivalence and consequence with counter-assignments, and a checked resolution proof builder.',
  },
  {
    id: 'predicate',
    title: 'Predicate logic: free & bound',
    chapter: 6,
    sections: ['6.6'],
    blurb: 'Parse a predicate formula and see every variable occurrence marked free or bound.',
  },
];
