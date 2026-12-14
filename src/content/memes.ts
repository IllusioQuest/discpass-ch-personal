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
  {
    kind: 'nope-yes',
    nope: '$A \\to B \\equiv B \\to A$',
    yes: '$A \\to B \\equiv \\neg B \\to \\neg A$',
  },
  {
    kind: 'nope-yes',
    nope: 'Resolving $\\{A, B\\}$ and $\\{\\neg A, \\neg B\\}$ to $\\emptyset$ in one step',
    yes: 'One literal per step: $\\{B, \\neg B\\}$, which helps nobody',
  },
  {
    kind: 'nope-yes',
    nope: 'Drawing a Hasse diagram with every pair of the relation',
    yes: 'Only the covering pairs: no loops, no transitive shortcuts',
  },
  {
    kind: 'nope-yes',
    nope: '"$\\mathbb{Z}_{12}^*$ is cyclic, obviously"',
    yes: '$\\mathbb{Z}_{12}^* = \\{1, 5, 7, 11\\}$ and every element has order at most $2$',
  },
  {
    kind: 'brain',
    steps: [
      '$x^2 + 1$ has no real root',
      'So $x^2 + 1$ is irreducible over $\\mathbb{R}$',
      'In $\\mathrm{GF}(2)[x]$: $x^2 + 1 = (x + 1)^2$',
      'Always check the field first',
    ],
  },
  {
    kind: 'nobody',
    who: 'Fermat',
    says: '$a^{p-1} \\equiv_p 1$ whenever $p \\nmid a$, just saying',
  },
  {
    kind: 'nobody',
    who: 'The empty set',
    says: '$\\emptyset \\subseteq A$ for every set $A$. You are welcome.',
  },
  {
    kind: 'versus',
    expectation: 'Solve $x^2 \\equiv_8 1$. Surely only $x \\equiv_8 \\pm 1$.',
    reality: '$1, 3, 5, 7$. All of them.',
  },
  {
    kind: 'versus',
    expectation:
      '$\\forall x\\, \\exists y\; P(x, y)$ and $\\exists y\\, \\forall x\; P(x, y)$ mean the same.',
    reality: 'Everyone has a mother $\\neq$ someone is everyone’s mother.',
  },
];
