/**
 * The recurring task types of the Diskrete Mathematik exams, derived from a
 * manual classification of every exam part HS17–FS26 (see `exams.ts`).
 *
 * Recipes and pitfalls are original teaching text (no exam wording). Math is
 * `$…$`-delimited and uses the script's notation.
 */
import type { TaskType } from './model';

export const TASK_TYPES: readonly TaskType[] = [
  // ───────────────────────────── Chapter 2 ─────────────────────────────
  {
    id: 'pigeonhole',
    title: 'Pigeonhole arguments',
    chapter: 2,
    sections: ['2.6.8'],
    concepts: ['thm-2.10'],
    summary:
      'Show that among finitely many objects two must share a property (equal sums, equal remainders, equal degrees, …).',
    recipe: [
      'Decide what the pigeons are (the objects) and what the holes are (the possible values of the property).',
      'Count: if there are more pigeons than holes, Theorem 2.10 gives a hole with $\\ge 2$ pigeons.',
      'For "sum divisible by $n$" tasks, the pigeons are usually prefix sums $s_j = a_1 + \\dots + a_j$ and the holes their remainders $R_n(s_j)$.',
      'Translate the collision back: two prefix sums with equal remainder give a block whose sum is $\\equiv_n 0$.',
    ],
    pitfalls: [
      'Forgetting to handle the case where some pigeon already has the desired property alone (e.g. a prefix sum that is already $\\equiv_n 0$).',
      'Holes that are not exhaustive: every pigeon must land in exactly one hole.',
    ],
  },
  {
    id: 'induction',
    title: 'Proof by induction',
    chapter: 2,
    sections: ['2.6.10'],
    concepts: ['thm-2.11'],
    summary:
      'Prove a statement for all $n \\in \\mathbb{N}$ (often about recursively defined sequences such as Fibonacci).',
    recipe: [
      'State the predicate $P(n)$ explicitly.',
      'Base case: verify $P(n_0)$ for the smallest relevant $n_0$ (check whether the statement starts at $0$ or $1$!).',
      'Step: assume $P(n)$ (or $P(k)$ for all $k \\le n$) and derive $P(n+1)$, marking where the hypothesis is used.',
      'Conclude with Theorem 2.11.',
    ],
    pitfalls: [
      'Recursions using two predecessors need two base cases.',
      'Proving $P(n+1) \\Rightarrow P(n)$ instead of the other direction.',
    ],
  },
  {
    id: 'proof-patterns',
    title: 'Soundness of proof patterns',
    chapter: 2,
    sections: ['2.6'],
    concepts: ['def-2.12', 'def-2.17', 'lem-2.9', 'def-2.7'],
    summary:
      'Decide whether a described proof method is sound by turning it into a propositional consequence.',
    recipe: [
      'Introduce a propositional symbol for each statement ($S$, $T$, $U$, …).',
      'Write the steps the pattern asks you to prove as formulas $F_1, \\dots, F_k$.',
      'The pattern is sound iff $\\{F_1, \\dots, F_k\\} \\models S$; check with a truth table or find a falsifying assignment.',
    ],
    pitfalls: [
      'A counterexample must make all premises true and $S$ false — show the full assignment.',
    ],
  },

  // ───────────────────────────── Chapter 3 ─────────────────────────────
  {
    id: 'set-elements',
    title: 'List or count elements of set expressions',
    chapter: 3,
    sections: ['3.2'],
    concepts: ['def-3.7', 'def-3.8', 'def-3.6', 'def-3.4'],
    summary:
      'Evaluate expressions with $\\emptyset$, $\\{\\emptyset\\}$, $\\mathcal{P}$, $\\times$, $\\cup$, $\\cap$ and list/count the result.',
    recipe: [
      'Work from the inside out and rewrite each subexpression as an explicit set.',
      'Remove duplicates: $\\{a, a\\} = \\{a\\}$, and $\\{0,1\\} = \\{1,0\\}$.',
      'Remember $A \\times \\emptyset = \\emptyset$ and $|\\mathcal{P}(A)| = 2^{|A|}$, $|A \\times B| = |A|\\cdot|B|$.',
      'Distinguish $\\in$ from $\\subseteq$: $\\emptyset \\subseteq A$ always, but $\\emptyset \\in A$ only if listed.',
    ],
    pitfalls: [
      '$\\emptyset \\neq \\{\\emptyset\\}$: the first has 0 elements, the second 1.',
      'Pairs in a product are ordered: $(a, b) \\neq (b, a)$.',
      'Towers like $\\mathcal{P}(\\mathcal{P}(\\mathcal{P}(\\emptyset)))$: count by $2^{(\\cdot)}$ iteratively ($1, 2, 4, 16, \\dots$).',
    ],
    lab: 'sets',
    drill: 'set-cardinality',
  },
  {
    id: 'set-identities',
    title: 'Set identities and inclusions',
    chapter: 3,
    sections: ['3.2.4'],
    concepts: ['thm-3.4', 'lem-3.2', 'def-3.5', 'lem-2.1'],
    summary:
      'Prove or disprove an identity/inclusion between set expressions, or rewrite an expression so each set appears at most once.',
    recipe: [
      'To prove $X = Y$: show $x \\in X \\leftrightarrow x \\in Y$ for arbitrary $x$ (Def. 3.2), translating $\\cup, \\cap, \\setminus$ into $\\vee, \\wedge, \\neg$.',
      'Then manipulate the propositional formula with the laws of Lemma 2.1 — cite each law used.',
      'To disprove: give concrete small sets (often subsets of $\\{1, 2\\}$) and compute both sides.',
      'For "each set at most once": draw a Venn diagram, mark the regions of $X$, and read off a formula.',
    ],
    pitfalls: [
      'An inclusion $\\subseteq$ needs only one direction — do not prove more than asked, but do not prove less.',
    ],
    lab: 'sets',
  },
  {
    id: 'set-constructions',
    title: 'Find sets with given properties',
    chapter: 3,
    sections: ['3.2'],
    concepts: ['def-3.3', 'def-3.7', 'def-3.4'],
    summary:
      'Construct concrete sets satisfying membership/inclusion constraints (e.g. $A \\subseteq B$ and $A \\in B$).',
    recipe: [
      'Start from the smallest building blocks: $\\emptyset$, $\\{\\emptyset\\}$, $\\{1\\}$.',
      'Satisfy the $\\in$ constraints by explicitly listing the required elements, then check the $\\subseteq$ constraints.',
      'Verify every constraint once more at the end — these are all-or-nothing short questions.',
    ],
    pitfalls: ['Confusing "$A$ is an element of $B$" with "every element of $A$ is in $B$".'],
  },
  {
    id: 'relation-computation',
    title: 'Compute $\\rho^n$, $\\widehat{\\rho}$, $\\rho^*$, matrices',
    chapter: 3,
    sections: ['3.3.2', '3.3.4', '3.3.5', '3.3.7'],
    concepts: ['def-3.11', 'def-3.12', 'def-3.18'],
    summary:
      'For a concrete relation on a small set, compute powers, inverse, transitive closure, or the matrix representation.',
    recipe: [
      'Draw the relation as a directed graph.',
      '$a \\,\\rho^n\\, b$ iff there is a walk of exactly $n$ edges from $a$ to $b$; $\\rho^*$ is reachability with $\\ge 1$ edge.',
      'Alternatively, multiply Boolean matrices: $M_{\\rho\\sigma} = M_\\rho \\cdot M_\\sigma$ with $\\vee$ as addition.',
      'Use the row/column labelling the task prescribes (row = first component).',
    ],
    pitfalls: [
      '$\\rho^*$ in this course does not include $\\rho^0 = \\mathrm{id}$: $(a,a) \\in \\rho^*$ only if $a$ lies on a cycle.',
      'Composition order: $\\rho\\sigma$ means "first $\\rho$, then $\\sigma$".',
    ],
    lab: 'relations',
    drill: 'relation-power',
  },
  {
    id: 'relation-properties',
    title: 'Properties of a given relation',
    chapter: 3,
    sections: ['3.3.6'],
    concepts: ['def-3.13', 'def-3.14', 'def-3.15', 'def-3.16', 'def-3.17'],
    summary:
      'Decide which of reflexive, irreflexive, symmetric, antisymmetric, transitive a concrete relation has (or find one with given properties).',
    recipe: [
      'Check each definition separately against the graph or matrix.',
      'Reflexive: all diagonal entries $1$. Symmetric: matrix equals its transpose. Antisymmetric: no pair $a \\neq b$ with both $a\\rho b$ and $b \\rho a$.',
      'Transitive: for every path $a \\to b \\to c$ the shortcut $a \\to c$ exists ($\\rho^2 \\subseteq \\rho$, Lemma 3.9).',
      'For a "no", name the witness (the missing pair or the violating triple).',
    ],
    pitfalls: [
      'Symmetric and antisymmetric are not opposites: $\\mathrm{id}_A$ is both, and many relations are neither.',
      '"Not reflexive" does not imply "irreflexive".',
    ],
    lab: 'relations',
    drill: 'relation-properties',
  },
  {
    id: 'relation-preservation',
    title: 'Are properties preserved under $\\cup$, $\\cap$, $\\circ$, $^*$?',
    chapter: 3,
    sections: ['3.3.6', '3.3.7'],
    concepts: ['def-3.12', 'def-3.17', 'lem-3.9', 'lem-3.10', 'def-3.18'],
    summary:
      'Prove or disprove general statements like "the union of transitive relations is transitive" or "$\\rho\\sigma$ is symmetric".',
    recipe: [
      'First test the claim on tiny relations on $\\{1, 2, 3\\}$ to decide true/false.',
      'Disprove with a concrete counterexample and verify every hypothesis and the failing conclusion explicitly.',
      'Prove by unfolding definitions: take arbitrary $a, b, c$ with the premise (e.g. $a (\\rho \\cap \\sigma) b$), split into the component relations, apply their properties, recombine.',
      'For identities between relations use $\\widehat{\\rho\\sigma} = \\widehat{\\sigma}\\widehat{\\rho}$ (Lemma 3.8) and associativity (Lemma 3.7).',
    ],
    pitfalls: [
      'Intersection preserves reflexive, symmetric, antisymmetric and transitive; union generally does not preserve transitivity or antisymmetry.',
      'In a counterexample, check that the relations really satisfy all hypotheses (e.g. both are partial orders).',
    ],
    lab: 'relations',
  },
  {
    id: 'equivalence-relations',
    title: 'Equivalence relations and classes',
    chapter: 3,
    sections: ['3.4'],
    concepts: ['def-3.19', 'def-3.20', 'def-3.22', 'thm-3.11', 'def-3.21'],
    summary:
      'Prove that a relation is an equivalence relation, describe its classes $A/\\theta$, or count equivalence relations.',
    recipe: [
      'Prove reflexivity, symmetry and transitivity separately, each starting from the definition of the relation.',
      'Describe $[a]$ as a set and give a system of representatives.',
      'Counting equivalence relations = counting partitions (Theorem 3.11).',
      'For questions about the size of $A/\\theta$, exhibit an injection/bijection between classes and a known set.',
    ],
    pitfalls: [
      'Transitivity proofs need two hypotheses $a \\theta b$ and $b \\theta c$ — name the witnesses for both.',
    ],
    lab: 'relations',
  },
  {
    id: 'partial-orders',
    title: 'Prove a relation is a (total / well-) order',
    chapter: 3,
    sections: ['3.5.1', '3.5.3'],
    concepts: ['def-3.23', 'def-3.25', 'def-3.30', 'thm-3.13', 'def-3.28'],
    summary:
      'Show reflexive, antisymmetric, transitive for a custom order; possibly totality or well-orderedness.',
    recipe: [
      'Reflexive, antisymmetric, transitive — one paragraph each.',
      'For orders defined by cases (lexicographic style), do a case analysis on which case applies to each hypothesis.',
      'Total: for arbitrary $a, b$ show $a \\preceq b$ or $b \\preceq a$. Well-ordered: given non-empty $S$, construct its least element explicitly.',
    ],
    pitfalls: [
      'Well-ordered requires a least element of every non-empty subset, not just of the whole set.',
    ],
    lab: 'relations',
  },
  {
    id: 'hasse-diagrams',
    title: 'Draw a Hasse diagram',
    chapter: 3,
    sections: ['3.5.2'],
    concepts: ['def-3.27', 'def-3.26'],
    summary:
      'Draw the Hasse diagram of a finite poset, usually divisibility, $\\subseteq$, or polynomial divisibility.',
    recipe: [
      'Sort elements into levels (e.g. by number of prime factors with multiplicity for $\\mid$).',
      'Draw an edge from $a$ up to $b$ only if $b$ covers $a$: $a \\prec b$ and nothing in between within the set.',
      'Check: no edge is implied by transitivity of two others.',
    ],
    pitfalls: [
      'Covering is relative to the given set — $2 \\mid 8$ is a cover in $\\{2, 8, 9\\}$ but not in $\\{2, 4, 8\\}$.',
      'Do not draw arrows or loops; "up" encodes the direction.',
    ],
    lab: 'relations',
    drill: 'hasse-covers',
  },
  {
    id: 'poset-elements',
    title: 'Special elements, bounds, lattices',
    chapter: 3,
    sections: ['3.5.4', '3.5.5'],
    concepts: ['def-3.29', 'def-3.31', 'def-3.32'],
    summary:
      'Find minimal/maximal/least/greatest elements, upper/lower bounds, lub/glb, or decide whether a poset is a lattice.',
    recipe: [
      'Draw the Hasse diagram first.',
      'Minimal: nothing below it. Least: below everything (at most one).',
      'Upper bounds of $S$ are taken in the whole poset; the lub is the least of these (may not exist).',
      'Lattice: check every pair has a meet and a join; one pair without one is a counterexample.',
    ],
    pitfalls: [
      'Minimal $\\neq$ least: a poset can have several minimal elements but no least one.',
      'Upper bounds need not belong to $S$.',
    ],
    lab: 'relations',
    drill: 'poset-elements',
  },
  {
    id: 'functions',
    title: 'Injective / surjective / bijective, images, preimages',
    chapter: 3,
    sections: ['3.6'],
    concepts: ['def-3.39', 'def-3.36', 'def-3.38', 'def-3.41'],
    summary:
      'Prove properties of functions and compositions, or statements about $f(S \\cap T)$, $f^{-1}(T)$.',
    recipe: [
      'Injective: assume $f(a) = f(b)$ and derive $a = b$. Surjective: for arbitrary $b$ construct a preimage.',
      'For compositions: $g \\circ f$ injective $\\Rightarrow f$ injective; $g \\circ f$ surjective $\\Rightarrow g$ surjective.',
      'Image identities: prove both inclusions with element-chasing; disprove with a constant function.',
    ],
    pitfalls: [
      '$f^{-1}(T)$ (preimage) exists for every $f$; the inverse function $f^{-1}$ only for bijections.',
    ],
  },
  {
    id: 'countability',
    title: 'Countable or uncountable?',
    chapter: 3,
    sections: ['3.7'],
    concepts: ['def-3.42', 'thm-3.16', 'thm-3.22', 'thm-3.23', 'cor-3.20', 'lem-3.15'],
    summary:
      'Decide and prove whether a set (of sequences, functions, subsets, polynomials, classes, …) is countable. One of the highest-scoring task types.',
    recipe: [
      'Intuition first: "finitely describable objects" (finite strings, finite subsets, polynomials with rational coefficients) are countable; "infinitely many free choices" (arbitrary sequences, arbitrary subsets of $\\mathbb{N}$) are uncountable.',
      'Countable: give an injection into a known countable set ($\\mathbb{N}$, $\\{0,1\\}^*$, $\\mathbb{N}^k$, a countable union — Theorem 3.22). Prove injectivity.',
      'Uncountable: give an injection from $\\{0,1\\}^\\infty$ (or $\\mathcal{P}(\\mathbb{N})$, $\\mathbb{R}$) into the set, or run a diagonal argument directly.',
      'Use that subsets of countable sets are countable and that $A \\preceq B$ with $A$ uncountable makes $B$ uncountable.',
    ],
    pitfalls: [
      'The injection must land inside the target set — check every constraint of the set definition (e.g. "no two consecutive 1s").',
      'A diagonal argument must produce an element that really belongs to the set under consideration.',
      'Surjections go the other way: a surjection $\\mathbb{N} \\to A$ shows $A$ countable.',
    ],
    lab: 'countability',
  },

  // ───────────────────────────── Chapter 4 ─────────────────────────────
  {
    id: 'modular-powers',
    title: 'Compute $R_m(a^b)$',
    chapter: 4,
    sections: ['4.5', '5.3.8'],
    concepts: ['cor-5.14', 'lem-4.14', 'cor-4.17', 'thm-4.19', 'lem-5.12'],
    summary:
      'Compute remainders of huge powers (or sums of powers). Appears in almost every exam as a short question.',
    recipe: [
      'Reduce the base: replace $a$ by $R_m(a)$ (or by a small negative representative like $-1$).',
      'If $\\gcd(a, m) = 1$: reduce the exponent modulo $\\varphi(m)$ (Corollary 5.14) — or modulo the actual order of $a$ if you see it.',
      'If $m$ is composite with coprime factors, compute modulo each factor and combine with the CRT.',
      'Finish with square-and-multiply on the small remaining exponent.',
      'Sums $a^0 + \\dots + a^n$: use periodicity of $R_m(a^i)$ or the geometric-sum formula.',
    ],
    pitfalls: [
      'Exponent reduction modulo $\\varphi(m)$ requires $\\gcd(a, m) = 1$.',
      'Reduce the exponent modulo $\\varphi(m)$, not modulo $m$.',
    ],
    lab: 'number-theory',
    drill: 'modpow',
  },
  {
    id: 'gcd-lcm',
    title: 'gcd, lcm, Euclid, Bézout',
    chapter: 4,
    sections: ['4.2.3', '4.2.4', '4.3.3'],
    concepts: ['def-4.3', 'lem-4.2', 'cor-4.5', 'def-4.5', 'thm-4.6'],
    summary:
      'Compute gcds/lcms (often of large expressions), or determine possible values of $\\gcd(a^2, b)$ given $\\gcd(a,b)$.',
    recipe: [
      "Numbers: Euclid's algorithm, $\\gcd(m, n) = \\gcd(m, R_m(n))$ (Lemma 4.2).",
      'Expressions like $\\gcd(81, 48 + 3^{25})$: reduce the second argument modulo the first.',
      'Structural questions: compare prime exponents — $\\gcd$ takes the minimum, $\\mathrm{lcm}$ the maximum.',
    ],
    pitfalls: [
      'For "all possible values", argue both that each value occurs (example) and that no other value can.',
    ],
    lab: 'number-theory',
    drill: 'gcd',
  },
  {
    id: 'euler-phi',
    title: "Euler's function $\\varphi$",
    chapter: 4,
    sections: ['5.3.8'],
    concepts: ['def-5.17', 'lem-5.12', 'def-5.16'],
    summary:
      'Compute $\\varphi(n)$ or $|\\mathbb{Z}_n^*|$, solve $\\varphi(x) = n$, or reason about the set of $n$ with a $\\varphi$-property.',
    recipe: [
      'Factor $n = \\prod p_i^{e_i}$ and use $\\varphi(n) = \\prod (p_i - 1) p_i^{e_i - 1}$ (Lemma 5.12).',
      'For $\\varphi(x) = n$: candidate primes $p$ must satisfy $(p - 1) \\mid n$; build $x$ from them.',
      'Useful facts: $\\varphi(n)$ is even for $n \\ge 3$; $\\varphi(2n) = \\varphi(n)$ for odd $n$.',
    ],
    pitfalls: ['$\\varphi(1) = 1$, and $\\varphi$ is not injective.'],
    lab: 'number-theory',
    drill: 'phi',
  },
  {
    id: 'modular-inverse',
    title: 'Modular inverses and linear congruences',
    chapter: 4,
    sections: ['4.5.3'],
    concepts: ['lem-4.18', 'def-4.9', 'cor-4.5'],
    summary:
      'Compute $a^{-1} \\bmod m$ or solve (systems of) linear congruences over $\\mathbb{Z}_p$.',
    recipe: [
      'If a Bézout identity $ua + vm = 1$ is given, reduce it modulo $m$: $a^{-1} = R_m(u)$. For small $m$, try the candidates. (The extended Euclidean algorithm itself is not asked in the exam.)',
      'Linear systems mod a prime $p$: Gaussian elimination where "divide by $c$" means "multiply by $c^{-1} \\bmod p$".',
      'Check the solution by substitution — cheap insurance.',
    ],
    pitfalls: [
      'No inverse exists if $\\gcd(a, m) > 1$ (Lemma 4.18).',
      'Over $\\mathbb{Z}_6$ etc. (not prime) elimination may fail — some coefficients are not invertible.',
    ],
    lab: 'number-theory',
  },
  {
    id: 'crt',
    title: 'Systems of congruences (CRT)',
    chapter: 4,
    sections: ['4.5.4'],
    concepts: ['thm-4.19', 'def-4.9'],
    summary:
      'Find all solutions of a system $x \\equiv_{m_i} a_i$, possibly with non-coprime moduli or nonlinear first equations.',
    recipe: [
      'Bring each congruence to the form $x \\equiv_{m_i} a_i$ (solve $cx \\equiv a$ via inverses, or, for congruences involving $x^2$, test all residues).',
      'If moduli are not coprime, split them into prime powers and check consistency of the overlapping parts.',
      'Apply Theorem 4.19: $M_i = M/m_i$, $N_i = M_i^{-1} \\bmod m_i$, $x = R_M(\\sum a_i M_i N_i)$.',
      'All solutions: $x + kM$; list those in the requested range.',
    ],
    pitfalls: [
      '"Find all solutions" requires arguing that there are no others (uniqueness modulo $M$).',
    ],
    lab: 'number-theory',
    drill: 'crt',
  },
  {
    id: 'rsa-dh',
    title: 'RSA and Diffie–Hellman computations',
    chapter: 4,
    sections: ['4.6', '5.4', '5.3.6'],
    concepts: ['thm-5.16', 'cor-5.14', 'lem-4.18'],
    summary:
      'Compute an RSA secret key, decrypt a ciphertext, or the Diffie–Hellman key in a given (possibly additive) group.',
    recipe: [
      'RSA: factor $n = pq$, compute $\\varphi(n) = (p-1)(q-1)$, then $d = e^{-1} \\bmod \\varphi(n)$.',
      'Decrypt $m = R_n(c^d)$ — compute modulo $p$ and $q$ separately and combine with CRT to keep numbers small.',
      'DH in $\\langle \\mathbb{Z}_n; \\oplus \\rangle$: "exponentiation" is multiplication, so $x_A = y_A \\cdot g^{-1} \\bmod n$ is easy — that is why the group is insecure.',
    ],
    pitfalls: ['$d$ is an inverse modulo $\\varphi(n)$, not modulo $n$.'],
    lab: 'number-theory',
  },
  {
    id: 'congruence-proofs',
    title: 'Divisibility and congruence proofs',
    chapter: 4,
    sections: ['4.2', '4.5'],
    concepts: ['def-4.1', 'def-4.8', 'lem-4.14', 'cor-4.5', 'lem-4.7', 'cor-5.14'],
    summary:
      'Prove statements like "$a \\mid bc$ and $\\gcd(a,b)=1$ imply $a \\mid c$", or implications between congruences.',
    recipe: [
      'Unfold: $a \\mid b$ means $b = ka$; $a \\equiv_m b$ means $m \\mid a - b$.',
      'gcd facts: use Bézout $ua + vb = \\gcd(a, b)$ and multiply through.',
      'Exponent congruences: reduce bases mod $m$, then use Fermat/Euler to compare exponents modulo the order.',
      'Use the CRT to split a modulus into coprime factors and prove each part separately.',
    ],
    pitfalls: [
      '"Without using primes" means you may not use unique factorization — work with Bézout only.',
    ],
    lab: 'number-theory',
  },
  {
    id: 'diophantine-mod',
    title: 'No integer solutions — argue modulo $m$',
    chapter: 4,
    sections: ['4.5.1', '4.5.2'],
    concepts: ['lem-4.14', 'cor-4.15', 'def-4.8'],
    summary:
      'Show an equation like $x^4 = y^2 + 3$ or $x^3 + y^3 = 2026$ has no integer solutions.',
    recipe: [
      'Pick a small modulus where powers take few values: squares mod $4$ or $8$, cubes mod $7$ or $9$, fourth powers mod $16$ or $5$.',
      'Tabulate all residues of each side (Corollary 4.15 lets you reduce $x, y$ first).',
      'Show that the sets of possible residues of the two sides are disjoint.',
    ],
    pitfalls: ['A modulus where the residue sets overlap proves nothing — try another one.'],
    lab: 'number-theory',
  },
  {
    id: 'primes',
    title: 'Primality and factorization arguments',
    chapter: 4,
    sections: ['4.3'],
    concepts: ['def-4.6', 'thm-4.6', 'lem-4.7'],
    summary:
      'Prove that numbers of a certain form are (not) prime, or that a polynomial cannot only produce primes.',
    recipe: [
      'Look for a non-trivial factorization, often algebraic: $x^4 + x^2 + 1 = (x^2 + x + 1)(x^2 - x + 1)$, $2^{ab} - 1$ divisible by $2^a - 1$.',
      'Or show divisibility by a fixed small prime via congruences.',
      'For "not prime", make sure both factors are $> 1$.',
    ],
    pitfalls: ['A factor equal to $1$ (or $-1$) does not show compositeness.'],
  },

  // ───────────────────────────── Chapter 5 ─────────────────────────────
  {
    id: 'algebra-axioms',
    title: 'Is it a monoid / group?',
    chapter: 5,
    sections: ['5.2'],
    concepts: ['def-5.5', 'def-5.7', 'def-5.4', 'def-5.3', 'def-5.6'],
    summary:
      'Given a set with an operation (often a funny one like $a \\star b = a + b - ab$), decide monoid / group / neither.',
    recipe: [
      'Closure: is the result always in the set (watch excluded points like $\\mathbb{Q} \\setminus \\{2\\}$)?',
      'Associativity: expand both $a \\star (b \\star c)$ and $(a \\star b) \\star c$.',
      'Neutral element: solve $a \\star e = a$ for $e$, check it works on both sides.',
      'Inverses: solve $a \\star b = e$ for $b$; find an element without inverse to disprove "group".',
    ],
    pitfalls: [
      'Forgetting closure — the most common lost point.',
      'A neutral element must be the same $e$ for all $a$.',
    ],
    lab: 'groups',
  },
  {
    id: 'group-proofs',
    title: 'Proofs from the group axioms',
    chapter: 5,
    sections: ['5.2.3', '5.2.4'],
    concepts: ['def-5.7', 'lem-5.3', 'def-5.8'],
    summary:
      'Show identities like $\\widehat{\\widehat{a}} = a$, commutativity criteria, or orders $\\mathrm{ord}(ab) = \\mathrm{ord}(ba)$.',
    recipe: [
      'Write each step as one equation and justify it by exactly one axiom (G1–G3) or lemma.',
      'Typical trick: multiply both sides by an inverse and use associativity to regroup.',
      'For commutativity criteria ($a^2 = e$ for all $a$, $g \\mapsto \\widehat{g}$ homomorphism, …), compute $\\widehat{ab}$ two ways.',
    ],
    pitfalls: [
      'Do not use commutativity unless it is given.',
      'If the task forbids lemmas, re-prove cancellation yourself.',
    ],
    lab: 'groups',
  },
  {
    id: 'subgroups',
    title: 'Prove that $H$ is a subgroup',
    chapter: 5,
    sections: ['5.3.2'],
    concepts: ['def-5.11', 'lem-5.5', 'def-5.10'],
    summary: 'Show a set (kernel, center, equalizer, elements of finite order, …) is a subgroup.',
    recipe: [
      'Check the three closure conditions of Definition 5.11: $e \\in H$; $a, b \\in H \\Rightarrow a * b \\in H$; $a \\in H \\Rightarrow \\widehat{a} \\in H$.',
      'Unfold the membership condition for $a * b$ and use the condition for $a$ and $b$.',
      'In finite groups, closure under $*$ plus non-emptiness suffices (the inverse is a power of the element).',
    ],
    pitfalls: ['Associativity is inherited — no need to prove it.'],
    lab: 'groups',
  },
  {
    id: 'homomorphisms',
    title: 'Homomorphisms and isomorphisms',
    chapter: 5,
    sections: ['5.2.5'],
    concepts: ['def-5.10', 'lem-5.5', 'thm-5.7'],
    summary:
      'Prove a map is a homomorphism, show properties (kernel trivial ⇔ injective, orders preserved), or find an isomorphism.',
    recipe: [
      'Homomorphism: verify $\\psi(a * b) = \\psi(a) \\star \\psi(b)$ for arbitrary $a, b$.',
      "Use $\\psi(e) = e'$ and $\\psi(\\widehat{a}) = \\widetilde{\\psi(a)}$ (Lemma 5.5).",
      'To show non-isomorphism, find an invariant that differs: number of elements of each order, cyclicity, commutativity.',
      'Isomorphisms between cyclic groups: map a generator to a generator.',
    ],
    pitfalls: ['A bijection that is not a homomorphism is not an isomorphism.'],
    lab: 'groups',
  },
  {
    id: 'cyclic-groups',
    title: 'Orders, generators, subgroups of cyclic groups',
    chapter: 5,
    sections: ['5.3.3', '5.3.4', '5.3.5', '5.3.7', '5.3.8'],
    concepts: ['def-5.12', 'def-5.15', 'thm-5.8', 'cor-5.9', 'cor-5.11', 'thm-5.15', 'thm-5.7'],
    summary:
      'Count/list generators or subgroups of $\\mathbb{Z}_n$, $\\mathbb{Z}_m^*$, products; orders of elements; cyclic or not; isomorphism questions.',
    recipe: [
      '$\\mathbb{Z}_n$: $\\mathrm{ord}(a) = n / \\gcd(a, n)$; generators are the $a$ with $\\gcd(a, n) = 1$ ($\\varphi(n)$ many).',
      'Subgroups of a cyclic group of order $n$: exactly one per divisor $d$ of $n$, namely $\\langle n/d \\rangle$.',
      'In a direct product: $\\mathrm{ord}((a, b)) = \\mathrm{lcm}(\\mathrm{ord}(a), \\mathrm{ord}(b))$; $\\mathbb{Z}_m \\times \\mathbb{Z}_n$ is cyclic iff $\\gcd(m, n) = 1$.',
      '$\\mathbb{Z}_m^*$ is cyclic iff $m \\in \\{2, 4, p^e, 2p^e\\}$ (Theorem 5.15); a cyclic group of order $k$ has $\\varphi(k)$ generators.',
      'Groups of prime order are cyclic (Corollary 5.11).',
    ],
    pitfalls: [
      'Count generators of $\\mathbb{Z}_m^*$ as $\\varphi(\\varphi(m))$, not $\\varphi(m)$.',
    ],
    lab: 'groups',
    drill: 'group-order',
  },
  {
    id: 'ring-proofs',
    title: 'Proofs from the ring axioms',
    chapter: 5,
    sections: ['5.5.1', '5.5.2', '5.5.4'],
    concepts: ['def-5.18', 'lem-5.17', 'def-5.20', 'def-5.23', 'def-5.24'],
    summary:
      'E.g. "if $a^2 = a$ for all $a$ then $R$ is commutative", unit/zero-divisor arguments, characteristic is prime.',
    recipe: [
      'Expand cleverly chosen expressions such as $(a + b)^2$ or $(a + a)^2$ and compare.',
      'Use only the listed axioms and Lemma 5.17 ($0a = 0$, sign rules) unless more is allowed.',
      'For zerodivisors: exhibit the partner $b \\neq 0$ with $ab = 0$ and prove $b \\neq 0$.',
    ],
    pitfalls: ['Rings need not be commutative — keep the order of factors.'],
  },
  {
    id: 'units-zerodivisors',
    title: 'Units, zerodivisors, integral domains, fields',
    chapter: 5,
    sections: ['5.5.2', '5.5.4', '5.5.6'],
    concepts: ['def-5.20', 'def-5.23', 'def-5.24', 'def-5.26', 'thm-5.23', 'thm-5.24', 'lem-5.22'],
    summary:
      'List units/zerodivisors of $\\mathbb{Z}_n$, $F[x]_{m(x)}$, $R[x]$, or classify structures as ring / integral domain / field.',
    recipe: [
      'In $\\mathbb{Z}_n$: units are $\\gcd(a, n) = 1$; every other nonzero element is a zerodivisor.',
      'Units of $D[x]$ for an integral domain $D$: the constant units (Lemma 5.22). $\\mathbb{Z}[x]^* = \\{1, -1\\}$.',
      'Field $\\Rightarrow$ integral domain $\\Rightarrow$ no zerodivisors; finite integral domains are fields.',
      'Standard examples: $\\mathbb{Z}$ (integral domain, not field), $\\mathbb{Z}_6$ (ring, not integral domain), $\\mathbb{Z}_3 \\times \\mathbb{Z}_3$ (not a field: $(1,0)(0,1) = 0$).',
    ],
    pitfalls: ['$0$ is never a zerodivisor by definition and never a unit in a nontrivial ring.'],
    lab: 'fields',
  },
  {
    id: 'polynomial-arithmetic',
    title: 'Polynomial arithmetic, division, gcd',
    chapter: 5,
    sections: ['5.5.5', '5.6.2'],
    concepts: ['def-5.25', 'thm-5.25', 'def-5.29', 'lem-5.22'],
    summary:
      'Compute products, remainders $R_{m(x)}(a(x))$, quotients or gcds of polynomials over $\\mathbb{Z}_p$ or $\\mathbb{Q}$.',
    recipe: [
      'Long division, reducing coefficients modulo $p$ at every step.',
      'Shortcut for remainders: replace $m(x)$ by $0$, e.g. modulo $x^2 + 1$ substitute $x^2 = -1$.',
      "gcd: Euclid's algorithm on polynomials; make the result monic.",
    ],
    pitfalls: ['Over non-fields (e.g. $\\mathbb{Z}_8$) degrees need not add — $(2x)(4x) = 0$.'],
    lab: 'fields',
    drill: 'poly-mod',
  },
  {
    id: 'roots-irreducibility',
    title: 'Roots, factorization, irreducibility',
    chapter: 5,
    sections: ['5.6.1', '5.7.2'],
    concepts: ['def-5.28', 'lem-5.29', 'cor-5.30', 'thm-5.31', 'def-5.33'],
    summary: 'Find roots in $\\mathbb{Z}_p$, factor into irreducibles, or prove (ir)reducibility.',
    recipe: [
      'Find roots by testing all $\\alpha \\in \\mathbb{Z}_p$; each root $\\alpha$ splits off a factor $(x - \\alpha)$ (Lemma 5.29).',
      'Degree 2 or 3: irreducible iff no root (Corollary 5.30).',
      'Degree 4 or 5: no roots and no irreducible quadratic factor — divide by all monic irreducible quadratics.',
      'Watch for constants: over a field, $2x^2 + 1$ and $x^2 + 2^{-1}$ have the same factorization up to a unit.',
    ],
    pitfalls: [
      '"No roots" does not imply irreducible from degree 4 on (e.g. $(x^2+x+1)^2$ over $\\mathbb{Z}_2$).',
    ],
    lab: 'fields',
    drill: 'poly-roots',
  },
  {
    id: 'extension-fields',
    title: 'Computing in $F[x]_{m(x)}$',
    chapter: 5,
    sections: ['5.8'],
    concepts: ['def-5.34', 'lem-5.34', 'lem-5.36', 'thm-5.37', 'thm-5.40'],
    summary:
      'Is $F[x]_{m(x)}$ a field? Its size, inverses, generators of the multiplicative group, solving equations in it.',
    recipe: [
      'Field iff $m(x)$ irreducible (Theorem 5.37); size $q^{\\deg m}$ (Lemma 5.34).',
      'Inverse of $a(x)$: extended Euclid on $(a(x), m(x))$, or set up $(a(x)) (bx + c) \\equiv 1$ and solve a linear system.',
      'Generator of $F^*$ (order $q^d - 1$): $g$ is a generator iff $g^{(q^d - 1)/p} \\neq 1$ for every prime $p$ dividing $q^d - 1$.',
      'To find an $m(x)$ for a field with $p^d$ elements: pick a monic degree-$d$ polynomial and prove irreducibility.',
    ],
    pitfalls: ['Reduce modulo $m(x)$ after every multiplication, and coefficients modulo $p$.'],
    lab: 'fields',
    drill: 'field-inverse',
  },
  {
    id: 'polynomial-proofs',
    title: 'Proofs about polynomials and fields',
    chapter: 5,
    sections: ['5.6', '5.7', '5.8'],
    concepts: ['thm-5.31', 'lem-5.32', 'thm-5.37', 'lem-5.22', 'def-5.19'],
    summary:
      'Theoretical results: finite fields have root-free polynomials, infinitely many irreducibles, characteristic is prime, …',
    recipe: [
      'Over a finite field $F$, $\\prod_{a \\in F} (x - a)$ vanishes everywhere — a standard building block.',
      'Degree arguments: a nonzero polynomial of degree $d$ has at most $d$ roots (Theorem 5.31).',
      "Mimic proofs for $\\mathbb{Z}$: Euclid's infinitude-of-primes argument works for irreducible polynomials too.",
    ],
    pitfalls: [
      'Polynomials are formal objects: different polynomials can define the same function over a finite field.',
    ],
    lab: 'fields',
  },
  {
    id: 'interpolation',
    title: 'Interpolation',
    chapter: 5,
    sections: ['5.7.3'],
    concepts: ['lem-5.32'],
    summary:
      'Find a polynomial of small degree through prescribed points, possibly over an extension field.',
    recipe: [
      'For degree $\\le 1$ through two points: solve $a\\alpha_1 + b = \\beta_1$, $a\\alpha_2 + b = \\beta_2$.',
      'In general use Lagrange: $a(x) = \\sum_i \\beta_i \\prod_{j \\neq i} \\frac{x - \\alpha_j}{\\alpha_i - \\alpha_j}$.',
      'Verify by evaluating at all given points.',
    ],
    pitfalls: ['Division means multiplication by an inverse in the field.'],
    lab: 'fields',
  },
  {
    id: 'codes',
    title: 'Error-correcting codes',
    chapter: 5,
    sections: ['5.9'],
    concepts: ['def-5.37', 'def-5.38', 'thm-5.41', 'thm-5.42'],
    summary: 'Compute the minimum distance of a code or decide how many errors it can correct.',
    recipe: [
      'Compute Hamming distances of all pairs of distinct codewords; $d_{\\min}$ is the smallest.',
      'For linear codes (closed under $+$): $d_{\\min}$ equals the smallest weight of a nonzero codeword.',
      '$t$ errors correctable iff $d_{\\min} \\ge 2t + 1$ (Theorem 5.41). Polynomial codes: $d_{\\min} = n - k + 1$.',
    ],
    pitfalls: ['Only distinct codewords are compared.'],
    lab: 'fields',
    drill: 'code-distance',
  },

  // ───────────────────────────── Chapter 6 ─────────────────────────────
  {
    id: 'normal-forms',
    title: 'CNF / DNF and equivalence transformations',
    chapter: 6,
    sections: ['6.5.4', '2.3.3'],
    concepts: ['def-6.26', 'def-6.27', 'thm-6.4', 'lem-2.1'],
    summary:
      'Convert a formula to CNF or DNF (sometimes with each atom at most once), or recognize normal forms.',
    recipe: [
      'Small number of variables: build the function table. DNF = one conjunction per 1-row; CNF = one disjunction per 0-row (negated literals).',
      'Alternatively: eliminate $\\rightarrow, \\leftrightarrow$; push $\\neg$ inward (De Morgan); distribute.',
      'For "each atom at most once", simplify using the table (look for patterns like "true iff $A$ or ($B$ and $C$)").',
      'Recognition: a single literal or a single conjunction of literals is both a CNF and a DNF.',
    ],
    pitfalls: ['$A \\wedge B$ is a CNF (two one-literal clauses) and a DNF (one term).'],
    lab: 'logic',
    drill: 'normal-form',
  },
  {
    id: 'propositional-semantics',
    title: 'Models, tautologies, satisfiability',
    chapter: 6,
    sections: ['6.3.5', '6.5.2', '2.3.6'],
    concepts: ['def-6.9', 'def-6.10', 'def-6.11', 'def-6.12', 'lem-6.2', 'lem-6.3'],
    summary:
      'List models, decide validity, or prove/disprove meta-statements like "if $F \\to G$ and $G \\to H$ are satisfiable then $F \\to H$ is".',
    recipe: [
      'Concrete formulas: truth table, or reason about when the formula is false.',
      'Meta-statements about arbitrary $F, G, H$: to disprove, choose concrete formulas (e.g. $F = A$, $H = \\neg A$, $G = \\top$).',
      'To prove, argue with interpretations: "let $\\mathcal{A}$ be a model of …, then …".',
    ],
    pitfalls: ['"$F$ not a tautology" is different from "$F$ unsatisfiable".'],
    lab: 'logic',
    drill: 'truth-table',
  },
  {
    id: 'resolution',
    title: 'Resolution proofs',
    chapter: 6,
    sections: ['6.5.5'],
    concepts: ['def-6.28', 'def-6.29', 'def-6.30', 'lem-6.5', 'thm-6.6', 'lem-6.3'],
    summary:
      'Prove unsatisfiability, a consequence $M \\models G$, or validity using the resolution calculus. 5–12 points almost every exam.',
    recipe: [
      'Reduce the goal to unsatisfiability (Lemma 6.3): for $M \\models G$ use $M \\cup \\{\\neg G\\}$; for validity of $F$ use $\\{\\neg F\\}$.',
      'Convert each formula to CNF and write down the clause set $\\mathcal{K}$ — number the clauses.',
      'Resolve one literal pair per step, citing the two parent clauses, until you reach $\\emptyset$.',
      'Strategy: start from unit clauses ($\\{A\\}$, $\\{\\neg B\\}$) — they shrink the others fastest.',
    ],
    pitfalls: [
      'Never eliminate two complementary pairs in one step: $\\{A, B\\}$ and $\\{\\neg A, \\neg B\\}$ do not resolve to $\\emptyset$.',
      'Forgetting to negate the conclusion.',
    ],
    lab: 'logic',
    drill: 'resolution',
  },
  {
    id: 'calculus-derivations',
    title: 'Formal derivations in a given calculus',
    chapter: 6,
    sections: ['6.4'],
    concepts: ['def-6.17', 'def-6.18', 'def-6.20'],
    summary:
      'Derive a formula (often $A \\rightarrow A$ from $\\emptyset$) using only given Hilbert-style rules.',
    recipe: [
      'Work backwards from the goal: which rule can produce it, and with which instantiation?',
      'Write each step as: number, formula, rule name, instantiation ($F := \\dots$, $G := \\dots$), and the premises used.',
      'Classic: from axioms $F \\to (G \\to F)$ and the distributivity axiom, $A \\to A$ takes 5 steps (instantiate $G := A \\to A$ first).',
    ],
    pitfalls: [
      'Rules apply syntactically — you cannot silently use equivalences like $\\neg\\neg A \\equiv A$.',
    ],
  },
  {
    id: 'calculus-soundness',
    title: 'Soundness/completeness of rules and calculi',
    chapter: 6,
    sections: ['6.4.3', '6.5.5'],
    concepts: ['def-6.21', 'def-6.22', 'lem-6.5', 'thm-6.6'],
    summary:
      'Decide which derivation rules are correct, whether a calculus is sound/complete, or why resolution is not complete.',
    recipe: [
      'A rule $\\{F_1, \\dots, F_k\\} \\vdash G$ is correct iff $\\{F_1, \\dots, F_k\\} \\models G$ for all instantiations — check with a truth table over $F, G, H$ as atoms.',
      'Incorrect: give an instantiation and an assignment making premises true and conclusion false.',
      'Resolution is not complete: $\\{A\\} \\models \\{A, B\\}$, but no resolution step applies to $\\{\\{A\\}\\}$. It is only refutation-complete.',
    ],
    pitfalls: ['A calculus with no rules is sound; one that derives everything is complete.'],
    lab: 'logic',
  },
  {
    id: 'proof-systems',
    title: 'Proof systems $(\\mathcal{S}, \\mathcal{P}, \\tau, \\phi)$',
    chapter: 6,
    sections: ['6.2'],
    concepts: ['def-6.1', 'def-6.2', 'def-6.3'],
    summary: 'Decide or prove whether a (combined) proof system is sound and/or complete.',
    recipe: [
      'Write out precisely: sound $\\iff \\forall s, p\\,(\\phi(s, p) = 1 \\rightarrow \\tau(s) = 1)$; complete $\\iff \\forall s\\,(\\tau(s) = 1 \\rightarrow \\exists p\\,\\phi(s, p) = 1)$.',
      'For combined systems ($\\tau_3$ = "or"/"xor" of components) assume soundness/completeness of the components and chase the definitions.',
      'Disprove with tiny systems: $\\mathcal{S} = \\{s\\}$, $\\mathcal{P} = \\{p\\}$ and explicit $\\tau, \\phi$.',
    ],
    pitfalls: ['Completeness needs a proof for every true statement, not every statement.'],
  },
  {
    id: 'prenex-form',
    title: 'Prenex normal form',
    chapter: 6,
    sections: ['6.6.6', '6.6.7'],
    concepts: ['def-6.37', 'def-6.38', 'thm-6.10', 'lem-6.7', 'lem-6.9'],
    summary: 'Transform a predicate-logic formula into an equivalent formula in prenex form.',
    recipe: [
      'Rectify: rename bound variables so no variable is bound twice or both bound and free (Lemma 6.9).',
      'Eliminate $\\rightarrow$ and $\\leftrightarrow$.',
      'Push negations inward: $\\neg\\forall x F \\equiv \\exists x \\neg F$ and $\\neg\\exists x F \\equiv \\forall x \\neg F$.',
      'Pull quantifiers out one by one with $(Qx F) \\wedge H \\equiv Qx (F \\wedge H)$ for $x$ not free in $H$.',
    ],
    pitfalls: [
      'Free variables must stay free and keep their names.',
      'A quantifier in the premise of $\\rightarrow$ flips: $(\\forall x F) \\to G \\equiv \\exists x (F \\to G)$ (for $x$ not free in $G$).',
    ],
    lab: 'predicate',
  },
  {
    id: 'free-variables',
    title: 'Free symbols, bound variables and syntax',
    chapter: 6,
    sections: ['6.6.1', '6.6.2'],
    concepts: ['def-6.31', 'def-6.32', 'def-6.33'],
    summary:
      'Name the symbols that occur free (predicate and function symbols, free variable occurrences), or decide which expressions are syntactically formulas.',
    recipe: [
      'For each occurrence of a variable, walk outward: is it inside a $\\forall x$ / $\\exists x$ with the same variable? Then bound, else free.',
      'The free symbols of a formula are all its predicate symbols, all its function symbols (constants included) and every free occurrence of a variable (§6.6.3). List all of them when asked for the free symbols.',
      'Syntax: predicates take terms as arguments; functions cannot take formulas; $\\equiv$ and $\\models$ are not part of formulas.',
    ],
    pitfalls: [
      'The same variable can occur both free and bound in one formula.',
      'Forgetting the predicate and function symbols when the question asks for all free symbols.',
    ],
    lab: 'predicate',
    drill: 'free-vars',
  },
  {
    id: 'predicate-models',
    title: 'Find models / structures',
    chapter: 6,
    sections: ['6.6.3', '6.6.4'],
    concepts: ['def-6.34', 'def-6.35', 'def-6.36', 'def-6.9'],
    summary:
      'Give a model (often with $U = \\mathbb{N}$), formulas whose models all have $\\ge 2$ elements, or that axiomatize monoids/bijections.',
    recipe: [
      'A structure needs: universe $U$, an interpretation of every function and predicate symbol, and values for every free variable.',
      'Choose familiar interpretations ($P^{\\mathcal{A}} = {<}$, $f^{\\mathcal{A}}(n) = n + 1$) and check the formula.',
      '"At least two elements" without equality: $\\exists x \\exists y (P(x) \\wedge \\neg P(y))$. With equality: $\\exists x \\exists y\\, \\neg (x = y)$.',
    ],
    pitfalls: ['Forgetting to assign the free variables.'],
    lab: 'predicate',
  },
  {
    id: 'predicate-consequence',
    title: 'Prove/disprove $F \\models G$ via semantics',
    chapter: 6,
    sections: ['6.6.3', '6.6.5'],
    concepts: ['def-6.12', 'def-6.36', 'lem-6.7', 'lem-6.11'],
    summary:
      'Prove a consequence like $\\forall x (F \\vee G) \\models F \\vee \\exists x G$ from the definitions, or disprove one with a counter-structure.',
    recipe: [
      'Proof: "Let $\\mathcal{A}$ be any structure suitable for both with $\\mathcal{A}(F) = 1$." Unfold the semantics of each quantifier ($\\mathcal{A}_{[x \\to u]}$).',
      'Conclude $\\mathcal{A}(G) = 1$, citing the semantic definition at every step.',
      'Disproof: build a small structure (e.g. $U = \\{0, 1\\}$) that is a model of $F$ but not of $G$.',
      'Watch for $x$ free in a subformula — that is usually where the trap is.',
    ],
    pitfalls: [
      '$\\exists x \\forall y \\models \\forall y \\exists x$ holds; the converse does not.',
      'When lemmas are forbidden, even quantifier laws must be argued semantically.',
    ],
    lab: 'predicate',
  },
  {
    id: 'logic-modelling',
    title: 'Formalize statements in predicate logic',
    chapter: 6,
    sections: ['2.4', '6.6'],
    concepts: ['def-2.11', 'def-6.31'],
    summary:
      'Express number-theoretic statements with given predicates (less, equals, prime) and quantifiers.',
    recipe: [
      'Identify the quantifier structure in words: "for every … there is …".',
      'Restrict quantifiers with implications ($\\forall x (\\mathrm{prime}(x) \\rightarrow \\dots)$) and existentials with conjunctions.',
      'Re-read your formula aloud and compare with the statement.',
    ],
    pitfalls: [
      '$\\exists x (P(x) \\rightarrow Q(x))$ is almost always wrong — use $\\wedge$ under $\\exists$.',
    ],
  },
  {
    id: 'logic-operators',
    title: 'New logical operators / functional completeness',
    chapter: 6,
    sections: ['6.3.6', '6.5'],
    concepts: ['def-6.15', 'def-6.16', 'thm-6.4'],
    summary:
      'A new connective (NOR, NAND, $\\heartsuit$, …) is defined; express $\\neg$, $\\wedge$, $\\vee$ with it or decide completeness.',
    recipe: [
      'Express $\\neg F$ first, usually as $F \\circ F$.',
      'Then $\\wedge$ or $\\vee$ via De Morgan; check each by truth table.',
      'Completeness follows because $\\{\\neg, \\wedge\\}$ (or $\\{\\neg, \\vee\\}$) is complete (Theorem 6.4).',
      'To show incompleteness, find a property preserved by the operator (e.g. "true when all inputs are true").',
    ],
    pitfalls: ['Prove the equivalences by truth table, not by example.'],
    lab: 'logic',
  },
  {
    id: 'diagonalization',
    title: 'Diagonalization (logic view)',
    chapter: 6,
    sections: ['6.6.9', '3.7.4'],
    concepts: ['thm-6.12', 'thm-3.23', 'cor-6.13'],
    summary: 'Apply the diagonal tautology (Theorem 6.12) to prove non-existence results.',
    recipe: [
      'Identify the universe and the binary predicate $P(y, x)$ ("$y$ is in the $x$-th set", "bit $y$ of sequence $x$").',
      'Assume an $x$ with $P(y, x) \\leftrightarrow \\neg P(y, y)$ for all $y$; instantiate $y := x$ to get a contradiction.',
    ],
    pitfalls: ['Make sure the diagonal object is a legal member of the enumerated set.'],
    lab: 'countability',
  },
];

export const TASK_TYPE_BY_ID: ReadonlyMap<string, TaskType> = new Map(
  TASK_TYPES.map((type) => [type.id, type]),
);
