/**
 * Original text memes in well-known formats, drawn with emoji and CSS: no
 * meme images (those are other people's photos). Text is `$…$` rich text.
 * The maths in them must be correct, like everywhere else on the site.
 */
export type Meme =
  /** Two panels: reject the first, approve the second. */
  | { readonly kind: 'nope-yes'; readonly nope: string; readonly yes: string }
  /** An expanding brain: each line more enlightened than the last. */
  | { readonly kind: 'brain'; readonly steps: readonly string[] }
  /** "Nobody: … / X: …" */
  | { readonly kind: 'nobody'; readonly who: string; readonly says: string }
  /** Expectation vs. reality. */
  | { readonly kind: 'versus'; readonly expectation: string; readonly reality: string };

export const MEMES: readonly Meme[] = [
  {
    kind: 'nope-yes',
    nope: 'Checking all $2^n$ rows of the truth table',
    yes: 'Deriving $\\emptyset$ in four resolution steps',
  },
  {
    kind: 'nope-yes',
    nope: '$\\neg(A \\wedge B) \\equiv \\neg A \\wedge \\neg B$',
    yes: '$\\neg(A \\wedge B) \\equiv \\neg A \\vee \\neg B$',
  },
  {
    kind: 'nope-yes',
    nope: 'Computing $7^{222} \\bmod 11$ by multiplying 222 times',
    yes: 'Fermat: $7^{10} \\equiv_{11} 1$, so $7^{222} \\equiv_{11} 7^2 \\equiv_{11} 5$',
  },
  {
    kind: 'brain',
    steps: [
      '$\\mathbb{N}$ is infinite',
      '$\\mathbb{Z}$ is countable',
      '$\\mathbb{Q}$ is countable too',
      '$\\{0,1\\}^\\infty$ is uncountable, and I can prove it by diagonalisation',
    ],
  },
  {
    kind: 'brain',
    steps: [
      'Guessing the inverse of $7$ modulo $40$',
      'Trying $1, 2, 3, \\dots$ until something works',
      'Bézout: $3 \\cdot 40 - 17 \\cdot 7 = 1$',
      'So $7^{-1} \\equiv_{40} -17 \\equiv_{40} 23$. Check: $7 \\cdot 23 = 161 = 4 \\cdot 40 + 1$',
    ],
  },
  {
    kind: 'nobody',
    who: 'Lagrange',
    says: 'the order of every subgroup divides $|G|$, by the way',
  },
  {
    kind: 'nobody',
    who: 'Every induction proof',
    says: '"the base case is trivial"',
  },
  {
    kind: 'versus',
    expectation: 'Show that $\\preceq$ is a partial order: three lines.',
    reality:
      'Reflexive ✓, antisymmetric ✓, transitive… forty minutes later: still checking triples.',
  },
  {
    kind: 'versus',
    expectation: '"$\\rho$ is symmetric and transitive, so it is reflexive."',
    reality: 'The empty relation on $\\{1\\}$, quietly sitting there.',
  },
];
