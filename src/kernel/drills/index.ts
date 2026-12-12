/**
 * Practice drills: seeded generators of exam-style short questions whose
 * answers are structured and checked by the kernel — never by judgement.
 *
 * Every exercise is reproducible from (drill id, seed). Prompts, feedback and
 * solutions are text with `$…$` inline math.
 */
import { createRng, type Rng } from '../core';
import {
  classify,
  directProduct,
  elementOrder,
  minimumDistance,
  subgroups,
  zn,
  znStar,
} from '../algebra/group';
import * as P from '../algebra/polynomial';
import { pred, prop } from '../logic';
import {
  explainModPow,
  extendedEuclid,
  factorize,
  gcd,
  lcm,
  modInverse,
  phi,
  solveCrt,
} from '../number-theory';
import * as R from '../relations';
import { cardinality, evaluateSetExpression, toTex as setTex } from '../sets';

export type AnswerKind =
  'int' | 'ints' | 'pairs' | 'multi' | 'single' | 'formula' | 'poly' | 'clause' | 'names';

export interface Feedback {
  readonly correct: boolean;
  /** `$…$` rich text. */
  readonly message: string;
}

export interface Exercise {
  readonly drill: string;
  readonly seed: number;
  readonly prompt: string;
  /** Optional display-math block shown under the prompt. */
  readonly display?: string;
  readonly kind: AnswerKind;
  /** For `multi` / `single`. */
  readonly options?: readonly string[];
  /** Placeholder / format hint for the input. */
  readonly hint: string;
  /**
   * For `pairs`: the elements, as written in answers. The UI then offers a
   * tappable grid of all pairs instead of free typing.
   */
  readonly pairDomain?: readonly string[];
  readonly check: (answer: string) => Feedback;
  /** A canonical correct answer in input syntax (for "reveal" and tests). */
  readonly answer: string;
  /** Worked solution, one step per line. */
  readonly solution: readonly string[];
}

export interface Drill {
  readonly id: string;
  readonly title: string;
  readonly chapter: 2 | 3 | 4 | 5 | 6;
  /** Task type this drill trains. */
  readonly taskType: string;
  readonly generate: (rng: Rng, seed: number) => Exercise;
}

// ───────────────────────────── answer parsing ─────────────────────────────

const unreadable = (what: string): Feedback => ({
  correct: false,
  message: `Could not read your answer — expected ${what}.`,
});

export function parseInt0(s: string): number | undefined {
  const t = s.trim().replace(/^\+/, '').replace(/−/g, '-');
  return /^-?\d+$/.test(t) ? Number(t) : undefined;
}

export function parseIntSet(s: string): number[] | undefined {
  const t = s
    .trim()
    .replace(/^\{|\}$/g, '')
    .trim();
  if (t === '' || t === '∅') return [];
  const parts = t
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(parseInt0);
  return parts.some((x) => x === undefined)
    ? undefined
    : [...new Set(parts as number[])].sort((a, b) => a - b);
}

export function parsePairs(s: string): [number, number][] | undefined {
  const t = s
    .trim()
    .replace(/^\{|\}$/g, '')
    .trim();
  if (t === '' || t === '∅') return [];
  const re = /\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/g;
  const out: [number, number][] = [];
  let consumed = t.replace(re, (_, a: string, b: string) => {
    out.push([Number(a), Number(b)]);
    return '';
  });
  consumed = consumed.replace(/[\s,;]/g, '');
  return consumed === '' ? out : undefined;
}

const sameSet = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);
const setTexOf = (xs: readonly number[]) =>
  xs.length === 0 ? '\\emptyset' : `\\{${xs.join(', ')}\\}`;

function intCheck(expected: number, what = 'an integer'): (a: string) => Feedback {
  return (answer) => {
    const v = parseInt0(answer);
    if (v === undefined) return unreadable(what);
    return v === expected
      ? { correct: true, message: 'Correct.' }
      : { correct: false, message: `Not quite — the answer is $${expected}$.` };
  };
}

function intSetCheck(expected: readonly number[]): (a: string) => Feedback {
  return (answer) => {
    const v = parseIntSet(answer);
    if (v === undefined) return unreadable('numbers separated by commas');
    if (sameSet(v, expected)) return { correct: true, message: 'Correct.' };
    const missing = expected.filter((x) => !v.includes(x));
    const extra = v.filter((x) => !expected.includes(x));
    const parts = [
      missing.length ? `missing $${missing.join(', ')}$` : '',
      extra.length ? `should not contain $${extra.join(', ')}$` : '',
    ].filter(Boolean);
    return {
      correct: false,
      message: `Not quite: ${parts.join('; ')}. Expected $${setTexOf(expected)}$.`,
    };
  };
}

function pairsCheck(
  expected: readonly (readonly [number, number])[],
  label: (i: number) => string,
): (a: string) => Feedback {
  const k = (p: readonly [number, number]) => `${p[0]},${p[1]}`;
  const exp = new Set(expected.map(k));
  return (answer) => {
    const v = parsePairs(answer);
    if (v === undefined) return unreadable('pairs like (1,2), (2,3)');
    const got = new Set(v.map(k));
    const missing = [...exp].filter((x) => !got.has(x));
    const extra = [...got].filter((x) => !exp.has(x));
    if (missing.length === 0 && extra.length === 0) return { correct: true, message: 'Correct.' };
    const fmt = (xs: string[]) =>
      xs
        .map(
          (x) =>
            `(${x
              .split(',')
              .map((n) => label(Number(n)))
              .join(',')})`,
        )
        .join(', ');
    const parts = [
      missing.length ? `missing $${fmt(missing)}$` : '',
      extra.length ? `wrongly included $${fmt(extra)}$` : '',
    ].filter(Boolean);
    return { correct: false, message: `Not quite: ${parts.join('; ')}.` };
  };
}

// ───────────────────────────── chapter 3 drills ─────────────────────────────

const SET_TEMPLATES: readonly ((r: Rng) => string)[] = [
  (r) => `P(${r.pick(['{∅}', '{∅, {∅}}', '{1, {1}}', '{{∅}, ∅}', '{1, 2}'])})`,
  (r) =>
    `${r.pick(['{1, 2}', '{∅, 1}', '{0, 1, 2}'])} × ${r.pick(['{1, (2, 3)}', '{∅}', '{{0}, ∅}', '{1, 2, 3}'])}`,
  (r) => `P(${r.pick(['∅', '{∅}'])}) × ${r.pick(['{1, 2}', '{∅, {∅}}'])}`,
  (r) =>
    `(${r.pick(['{∅, 1}', '{1, 2, 3}', '{∅, {∅}}'])} ∪ ${r.pick(['{∅}', '{1, {1}}', '{3, 4}'])}) × ${r.pick(['∅', '{∅}', '{1, 2}'])}`,
  (r) => `P(P(${r.pick(['∅', '{∅}'])}))`,
  (r) => `P(${r.pick(['{∅, {∅}}', '{1, 2, 3}'])}) \\ ${r.pick(['{∅}', '{{1}, ∅}', '{∅, {∅}}'])}`,
  (r) =>
    `{${r.pick(['∅', '{∅}', '1'])}, ${r.pick(['{∅}', '∅', '{1}', '1'])}} × {${r.pick(['∅', '0', '{0}'])}, ${r.pick(['{0}', '∅', '1'])}}`,
];

const setCardinality: Drill = {
  id: 'set-cardinality',
  title: 'Count the elements of a set expression',
  chapter: 3,
  taskType: 'set-elements',
  generate: (rng, seed) => {
    const src = rng.pick(SET_TEMPLATES)(rng);
    const r = evaluateSetExpression(src);
    if (!r.ok) throw new Error(r.error);
    const n = cardinality(r.value);
    const shown = src
      .replace(/∅/g, '\\emptyset')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/P\(/g, '\\mathcal{P}(')
      .replace(/ \\ /g, ' \\setminus ')
      .replace(/×/g, '\\times')
      .replace(/∪/g, '\\cup');
    return {
      drill: 'set-cardinality',
      seed,
      kind: 'int',
      hint: 'a number, e.g. 4',
      prompt: 'How many elements does the following set have?',
      display: `S = ${shown}`,
      check: intCheck(n),
      answer: String(n),
      solution:
        n <= 24
          ? [`Evaluating from the inside out: $S = ${setTex(r.value)}$`, `So $|S| = ${n}$.`]
          : [
              `$|S| = ${n}$ (use $|A \\times B| = |A|\\cdot|B|$ and $|\\mathcal{P}(A)| = 2^{|A|}$).`,
            ],
    };
  },
};

function randomRelation(rng: Rng, n: number, density: number): R.Matrix {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => rng.chance(density)));
}

const pairTex = (pairs: readonly (readonly [number, number])[]) =>
  pairs.length === 0
    ? '\\emptyset'
    : `\\{${pairs.map(([a, b]) => `(${a + 1},${b + 1})`).join(', ')}\\}`;

const relationPower: Drill = {
  id: 'relation-power',
  title: 'Compute $\\rho^2$, $\\rho^3$ or $\\rho^*$',
  chapter: 3,
  taskType: 'relation-computation',
  generate: (rng, seed) => {
    const n = 4;
    let rel: R.Matrix;
    do rel = randomRelation(rng, n, 0.28);
    while (R.toPairs(rel).length < 3 || R.toPairs(rel).length > 6);
    const which = rng.pick(['2', '3', '*'] as const);
    const target = which === '*' ? R.transitiveClosure(rel) : R.power(rel, Number(which));
    const pairs = R.toPairs(target);
    return {
      drill: 'relation-power',
      seed,
      kind: 'pairs',
      pairDomain: ['1', '2', '3', '4'],
      hint: '(1,2), (2,3), … — or ∅',
      prompt: `Let $\\rho$ be the relation on $A = \\{1, 2, 3, 4\\}$ below. List all pairs of $\\rho^{${which}}$.`,
      display: `\\rho = ${pairTex(R.toPairs(rel))}`,
      check: pairsCheck(
        pairs.map(([a, b]) => [a + 1, b + 1] as const),
        (i) => `${i}`,
      ),
      answer: pairs.map(([a, b]) => `(${a + 1},${b + 1})`).join(', ') || '∅',
      solution: [
        which === '*'
          ? 'Draw the graph; $(a,b) \\in \\rho^*$ iff there is a walk of length $\\ge 1$ from $a$ to $b$ (no reflexive pairs added for free). Equivalently, take the union of the powers until nothing new appears:'
          : `$(a,b) \\in \\rho^{${which}}$ iff there is a walk of exactly ${which} edges from $a$ to $b$. Compute the powers one at a time, $\\rho^{k} = \\rho^{k-1}\\rho$:`,
        ...Array.from({ length: which === '*' ? n - 1 : Number(which) - 2 }, (_, i) => i + 2).map(
          (k) => `$\\rho^{${k}} = ${pairTex(R.toPairs(R.power(rel, k)))}$`,
        ),
        `$\\rho^{${which}} = ${pairTex(pairs)}$`,
      ],
    };
  },
};

const PROPERTY_NAMES = [
  'reflexive',
  'irreflexive',
  'symmetric',
  'antisymmetric',
  'transitive',
] as const;

const relationProperties: Drill = {
  id: 'relation-properties',
  title: 'Which properties does this relation have?',
  chapter: 3,
  taskType: 'relation-properties',
  generate: (rng, seed) => {
    const n = 3;
    const base = randomRelation(rng, n, 0.4);
    // Bias towards interesting relations: sometimes close or symmetrize.
    const rel = rng.chance(0.35)
      ? R.transitiveClosure(base)
      : rng.chance(0.3)
        ? R.union(base, R.inverse(base))
        : rng.chance(0.3)
          ? R.union(base, R.identity(n))
          : base;
    const p = R.properties(rel);
    const truth: Record<(typeof PROPERTY_NAMES)[number], boolean> = {
      reflexive: p.reflexive.holds,
      irreflexive: p.irreflexive.holds,
      symmetric: p.symmetric.holds,
      antisymmetric: p.antisymmetric.holds,
      transitive: p.transitive.holds,
    };
    const L = (i: number) => `${i + 1}`;
    const reason: Record<(typeof PROPERTY_NAMES)[number], string> = {
      reflexive: p.reflexive.holds
        ? 'every $(a,a)$ is present'
        : `$(${L(p.reflexive.witness)},${L(p.reflexive.witness)}) \\notin \\rho$`,
      irreflexive: p.irreflexive.holds
        ? 'no $(a,a)$ is present'
        : `$(${L(p.irreflexive.witness)},${L(p.irreflexive.witness)}) \\in \\rho$`,
      symmetric: p.symmetric.holds
        ? 'every pair has its mirror'
        : `$(${L(p.symmetric.witness[0])},${L(p.symmetric.witness[1])}) \\in \\rho$ but $(${L(p.symmetric.witness[1])},${L(p.symmetric.witness[0])}) \\notin \\rho$`,
      antisymmetric: p.antisymmetric.holds
        ? 'no two distinct elements are related both ways'
        : `both $(${L(p.antisymmetric.witness[0])},${L(p.antisymmetric.witness[1])})$ and $(${L(p.antisymmetric.witness[1])},${L(p.antisymmetric.witness[0])})$ are in $\\rho$`,
      transitive: p.transitive.holds
        ? 'every path $a \\to b \\to c$ has the shortcut $a \\to c$'
        : `$(${L(p.transitive.witness[0])},${L(p.transitive.witness[1])}), (${L(p.transitive.witness[1])},${L(p.transitive.witness[2])}) \\in \\rho$ but $(${L(p.transitive.witness[0])},${L(p.transitive.witness[2])}) \\notin \\rho$`,
    };
    return {
      drill: 'relation-properties',
      seed,
      kind: 'multi',
      options: [...PROPERTY_NAMES],
      hint: 'tick all that hold',
      prompt: 'Tick every property the relation $\\rho$ on $\\{1, 2, 3\\}$ has.',
      answer: PROPERTY_NAMES.filter((name) => truth[name]).join(','),
      display: `\\rho = ${pairTex(R.toPairs(rel))}`,
      check: (answer) => {
        const chosen = new Set(answer.split(',').filter(Boolean));
        const wrong = PROPERTY_NAMES.filter((name) => chosen.has(name) !== truth[name]);
        if (wrong.length === 0) return { correct: true, message: 'Correct.' };
        return {
          correct: false,
          message: wrong
            .map((name) => `${name}: ${truth[name] ? 'holds' : 'fails'} — ${reason[name]}.`)
            .join(' '),
        };
      },
      solution: PROPERTY_NAMES.map(
        (name) => `${truth[name] ? '✓' : '✗'} ${name}: ${reason[name]}.`,
      ),
    };
  },
};

const DIVISOR_SETS: readonly (readonly number[])[] = [
  [1, 2, 3, 4, 6, 12],
  [2, 3, 4, 6, 9, 18, 36],
  [1, 2, 4, 5, 10, 20],
  [2, 3, 5, 6, 10, 15, 30],
  [1, 3, 5, 9, 15, 45],
  [2, 4, 6, 8, 12, 24],
  [3, 6, 9, 12, 18, 36],
  [2, 3, 6, 9, 15, 18, 90],
  [1, 2, 3, 4, 6, 8, 12, 24],
  [4, 6, 8, 12, 16, 24, 48],
];

function subsetOf(rng: Rng, values: readonly number[]): number[] {
  const keep = rng.shuffle(values).slice(0, rng.int(5, values.length));
  return keep.sort((a, b) => a - b);
}

const hasseCovers: Drill = {
  id: 'hasse-covers',
  title: 'Edges of a Hasse diagram',
  chapter: 3,
  taskType: 'hasse-diagrams',
  generate: (rng, seed) => {
    const values = subsetOf(rng, rng.pick(DIVISOR_SETS));
    const covers = R.covers(R.divisibility(values)).map(
      ([a, b]) => [values[a], values[b]] as const,
    );
    return {
      drill: 'hasse-covers',
      seed,
      kind: 'pairs',
      pairDomain: values.map(String),
      hint: '(a,b) for every edge from a up to b',
      prompt: `List every edge $(a, b)$ of the Hasse diagram of the poset $(A; \\mid)$, where $b$ covers $a$.`,
      display: `A = \\{${values.join(', ')}\\}`,
      check: pairsCheck(covers, (i) => `${i}`),
      answer: covers.map(([a, b]) => `(${a},${b})`).join(', '),
      solution: [
        '$b$ covers $a$ iff $a \\mid b$, $a \\neq b$, and no $c \\in A$ lies strictly between them.',
        `Edges: $${covers.map(([a, b]) => `(${a},${b})`).join(', ')}$`,
      ],
    };
  },
};

const posetElements: Drill = {
  id: 'poset-elements',
  title: 'Minimal, maximal, bounds, lub',
  chapter: 3,
  taskType: 'poset-elements',
  generate: (rng, seed) => {
    const values = subsetOf(rng, rng.pick(DIVISOR_SETS));
    const d = R.divisibility(values);
    const kind = rng.pick(['minimal', 'maximal', 'upper', 'lub'] as const);
    const display = `(A; \\mid),\\quad A = \\{${values.join(', ')}\\}`;
    if (kind === 'minimal' || kind === 'maximal') {
      const res = (kind === 'minimal' ? R.minimal(d) : R.maximal(d))
        .map((i) => values[i])
        .sort((a, b) => a - b);
      return {
        drill: 'poset-elements',
        seed,
        kind: 'ints',
        hint: 'e.g. 2, 3',
        display,
        prompt: `List all ${kind} elements of the poset.`,
        check: intSetCheck(res),
        answer: res.join(', ') || '∅',
        solution: [
          `${kind === 'minimal' ? 'Minimal: no other element of $A$ divides it' : 'Maximal: it divides no other element of $A$'}.`,
          `Answer: $${setTexOf(res)}$`,
        ],
      };
    }
    const pair = rng
      .shuffle(values.map((_, i) => i))
      .slice(0, 2)
      .sort((a, b) => a - b);
    const S = `\\{${pair.map((i) => values[i]).join(', ')}\\}`;
    if (kind === 'upper') {
      const ub = R.upperBounds(d, pair).map((i) => values[i]);
      return {
        drill: 'poset-elements',
        seed,
        kind: 'ints',
        hint: 'numbers, or ∅ if none',
        display,
        prompt: `List all upper bounds of $S = ${S}$ in the poset.`,
        check: intSetCheck(ub),
        answer: ub.join(', ') || '∅',
        solution: [
          `Upper bounds: elements of $A$ divisible by every element of $S$.`,
          `Answer: $${setTexOf(ub)}$`,
        ],
      };
    }
    const l = R.lub(d, pair);
    const ans = l === undefined ? -1 : values[l];
    return {
      drill: 'poset-elements',
      seed,
      kind: 'int',
      hint: 'a number, or -1 if it does not exist',
      display,
      prompt: `What is the least upper bound (join) of $S = ${S}$? Enter $-1$ if it does not exist.`,
      check: intCheck(ans),
      answer: String(ans),
      solution: [
        `Upper bounds of $S$ in $A$: $${setTexOf(R.upperBounds(d, pair).map((i) => values[i]))}$.`,
        l === undefined
          ? 'They have no least element, so there is no lub.'
          : `The least of them is $${values[l]}$.`,
      ],
    };
  },
};

// ───────────────────────────── chapter 4 drills ─────────────────────────────

const modpow: Drill = {
  id: 'modpow',
  title: 'Compute $R_m(a^b)$',
  chapter: 4,
  taskType: 'modular-powers',
  generate: (rng, seed) => {
    const m = rng.pick([7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 21, 25, 26, 35, 63, 77, 100]);
    const a = rng.int(2, 400);
    const e = BigInt(rng.int(100, 9999)) * BigInt(rng.pick([1, 1, 7, 123]));
    const { result, steps } = explainModPow(a, e, m);
    return {
      drill: 'modpow',
      seed,
      kind: 'int',
      hint: 'a number in 0 … m−1',
      prompt: 'Compute the remainder:',
      display: `R_{${m}}\\left(${a}^{${e}}\\right)`,
      check: intCheck(result),
      answer: String(result),
      solution: steps.map((s) => `$${s.tex}$`),
    };
  },
};

const gcdDrill: Drill = {
  id: 'gcd',
  title: 'gcd and lcm',
  chapter: 4,
  taskType: 'gcd-lcm',
  generate: (rng, seed) => {
    const g = rng.pick([1, 2, 3, 6, 7, 9, 12, 13, 18]);
    const a = g * rng.int(5, 90);
    const b = g * rng.int(5, 90);
    const r = extendedEuclid(Math.max(a, b), Math.min(a, b));
    const ask = rng.pick(['gcd', 'lcm'] as const);
    const answer = ask === 'gcd' ? r.gcd : lcm(a, b);
    return {
      drill: 'gcd',
      seed,
      kind: 'int',
      hint: 'a positive integer',
      prompt: `Compute $\\${ask === 'gcd' ? 'gcd' : 'mathrm{lcm}'}(${a}, ${b})$.`,
      check: intCheck(answer),
      answer: String(answer),
      solution: [
        ...r.rows
          .filter((row) => row.b !== 0)
          .map((row) => `$${row.a} = ${row.q} \\cdot ${row.b} + ${row.r}$`),
        `The last non-zero remainder is $\\gcd(${a}, ${b}) = ${r.gcd}$.`,
        ...(ask === 'lcm'
          ? [`$\\mathrm{lcm}(${a}, ${b}) = ${a} \\cdot ${b} / ${r.gcd} = ${answer}$`]
          : []),
      ],
    };
  },
};

const phiDrill: Drill = {
  id: 'phi',
  title: "Euler's $\\varphi$",
  chapter: 4,
  taskType: 'euler-phi',
  generate: (rng, seed) => {
    const n = rng.pick([
      rng.int(10, 200),
      rng.pick([2, 3, 5, 7]) ** rng.int(2, 4) * rng.pick([1, 2, 3, 5, 11]),
      rng.int(100, 999),
    ]);
    const f = factorize(n);
    return {
      drill: 'phi',
      seed,
      kind: 'int',
      hint: 'a positive integer',
      prompt: `Compute $\\varphi(${n}) = |\\mathbb{Z}_{${n}}^*|$.`,
      check: intCheck(phi(n)),
      answer: String(phi(n)),
      solution: [
        `$${n} = ${f.map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(' \\cdot ')}$`,
        `$\\varphi(${n}) = ${f.map(([p, e]) => `(${p}-1)${e > 1 ? `\\cdot ${p}^{${e - 1}}` : ''}`).join(' \\cdot ')} = ${phi(n)}$ (Lemma 5.12).`,
      ],
    };
  },
};

const crtDrill: Drill = {
  id: 'crt',
  title: 'Chinese remainder theorem',
  chapter: 4,
  taskType: 'crt',
  generate: (rng, seed) => {
    const sets = [
      [3, 5],
      [4, 9],
      [5, 7],
      [3, 10, 7],
      [3, 4, 5],
      [7, 9],
      [5, 8],
      [11, 4],
      [3, 5, 7],
    ];
    const moduli = rng.pick(sets);
    let residues: number[];
    do residues = moduli.map((m) => rng.int(0, m - 1));
    while (new Set(residues).size === 1);
    const s = solveCrt(residues, moduli);
    const M = moduli.reduce((a, b) => a * b, 1);
    return {
      drill: 'crt',
      seed,
      kind: 'int',
      hint: `the unique x with 0 ≤ x < ${M}`,
      prompt: `Find the unique $x \\in \\mathbb{Z}_{${M}}$ with`,
      display: moduli.map((m, i) => `x \\equiv_{${m}} ${residues[i]}`).join(',\\quad '),
      check: intCheck(s.x as number),
      answer: String(s.x as number),
      solution: [
        ...s.steps.map((t) => `$${t}$`),
        `All solutions: $x = ${s.x} + ${M}k$, $k \\in \\mathbb{Z}$.`,
      ],
    };
  },
};

// ───────────────────────────── chapter 5 drills ─────────────────────────────

const groupOrder: Drill = {
  id: 'group-order',
  title: 'Orders, generators, subgroups',
  chapter: 5,
  taskType: 'cyclic-groups',
  generate: (rng, seed) => {
    const q = rng.int(0, 5);
    if (q === 0) {
      const n = rng.pick([12, 15, 18, 20, 24, 26, 30, 36, 42]);
      const a = rng.int(1, n - 1);
      return {
        drill: 'group-order',
        seed,
        kind: 'int',
        hint: 'a positive integer',
        prompt: `What is the order of $${a}$ in $\\langle \\mathbb{Z}_{${n}}; \\oplus \\rangle$?`,
        check: intCheck(n / gcd(a, n)),
        answer: String(n / gcd(a, n)),
        solution: [
          `$\\mathrm{ord}(a) = n / \\gcd(a, n) = ${n} / ${gcd(a, n)} = ${n / gcd(a, n)}$.`,
        ],
      };
    }
    if (q === 1) {
      const n = rng.pick([12, 14, 18, 20, 26, 30, 36, 60]);
      const gens = Array.from({ length: n }, (_, i) => i).filter((i) => gcd(i, n) === 1);
      return {
        drill: 'group-order',
        seed,
        kind: 'ints',
        hint: 'list all generators',
        prompt: `List all generators of $\\langle \\mathbb{Z}_{${n}}; \\oplus \\rangle$.`,
        check: intSetCheck(gens),
        answer: gens.join(', ') || '∅',
        solution: [
          `$a$ generates $\\mathbb{Z}_{${n}}$ iff $\\gcd(a, ${n}) = 1$ — there are $\\varphi(${n}) = ${gens.length}$ of them.`,
          `$${setTexOf(gens)}$`,
        ],
      };
    }
    if (q === 2) {
      const n = rng.pick([12, 14, 18, 24, 30, 36, 60, 100]);
      const count = subgroups(zn(n), 0).length;
      return {
        drill: 'group-order',
        seed,
        kind: 'int',
        hint: 'a positive integer',
        prompt: `How many subgroups does $\\langle \\mathbb{Z}_{${n}}; \\oplus \\rangle$ have?`,
        check: intCheck(count),
        answer: String(count),
        solution: [
          `A cyclic group of order $n$ has exactly one subgroup per divisor of $n$.`,
          `$${n}$ has ${count} divisors.`,
        ],
      };
    }
    if (q === 3) {
      const m = rng.pick([7, 9, 10, 11, 13, 14, 15, 18]);
      const g = znStar(m);
      const idx = rng.int(0, g.labels.length - 1);
      const ord = elementOrder(g, idx, 0);
      return {
        drill: 'group-order',
        seed,
        kind: 'int',
        hint: 'a positive integer',
        prompt: `What is the order of $${g.labels[idx]}$ in $\\langle \\mathbb{Z}_{${m}}^*; \\odot \\rangle$?`,
        check: intCheck(ord),
        answer: String(ord),
        solution: [
          `Compute powers of $${g.labels[idx]}$ modulo $${m}$ until you reach $1$; the order divides $|\\mathbb{Z}_{${m}}^*| = ${phi(m)}$ (Lagrange).`,
          `Order: $${ord}$.`,
        ],
      };
    }
    if (q === 4) {
      const m = rng.pick([2, 3, 4, 6]);
      const n = rng.pick([4, 5, 6, 9]);
      const a = rng.int(0, m - 1);
      const b = rng.int(0, n - 1);
      const oa = m / gcd(a, m);
      const ob = n / gcd(b, n);
      return {
        drill: 'group-order',
        seed,
        kind: 'int',
        hint: 'a positive integer',
        prompt: `What is the order of $(${a}, ${b})$ in $\\mathbb{Z}_{${m}} \\times \\mathbb{Z}_{${n}}$?`,
        check: intCheck(lcm(oa, ob)),
        answer: String(lcm(oa, ob)),
        solution: [
          `$\\mathrm{ord}((a,b)) = \\mathrm{lcm}(\\mathrm{ord}(a), \\mathrm{ord}(b)) = \\mathrm{lcm}(${oa}, ${ob}) = ${lcm(oa, ob)}$.`,
        ],
      };
    }
    const m = rng.pick([2, 3, 4, 6, 5]);
    const n = rng.pick([3, 4, 5, 6, 9, 10]);
    const cyclic = gcd(m, n) === 1;
    const g = directProduct(zn(m), zn(n));
    void classify(g);
    return {
      drill: 'group-order',
      seed,
      kind: 'single',
      options: ['cyclic', 'not cyclic'],
      hint: 'choose one',
      prompt: `Is $\\mathbb{Z}_{${m}} \\times \\mathbb{Z}_{${n}}$ cyclic?`,
      answer: cyclic ? 'cyclic' : 'not cyclic',
      check: (answer) =>
        answer === (cyclic ? 'cyclic' : 'not cyclic')
          ? { correct: true, message: 'Correct.' }
          : {
              correct: false,
              message: `It is ${cyclic ? '' : 'not '}cyclic: $\\gcd(${m}, ${n}) = ${gcd(m, n)}$.`,
            },
      solution: [
        `$\\mathbb{Z}_m \\times \\mathbb{Z}_n$ is cyclic iff $\\gcd(m, n) = 1$; the largest element order is $\\mathrm{lcm}(${m}, ${n}) = ${lcm(m, n)}$ vs. group order $${m * n}$.`,
      ],
    };
  },
};

function randomPoly(rng: Rng, deg: number, p: number, monicLead = false): P.Poly {
  const c = Array.from({ length: deg }, () => rng.int(0, p - 1));
  return P.normalize([...c, monicLead ? 1 : rng.int(1, p - 1)], p);
}

function polyCheck(expected: P.Poly, p: number): (a: string) => Feedback {
  return (answer) => {
    const v = P.parsePoly(answer, p);
    if (v === undefined) return unreadable('a polynomial like 2x^2 + x + 1');
    return P.equals(v, expected)
      ? { correct: true, message: 'Correct.' }
      : {
          correct: false,
          message: `Not quite — you entered $${P.toTex(v)}$, the answer is $${P.toTex(expected)}$.`,
        };
  };
}

const polyMod: Drill = {
  id: 'poly-mod',
  title: 'Polynomial remainders $R_{m(x)}(a(x))$',
  chapter: 5,
  taskType: 'polynomial-arithmetic',
  generate: (rng, seed) => {
    const p = rng.pick([2, 3, 5, 7]);
    const m = randomPoly(rng, rng.int(2, 3), p, true);
    const a = randomPoly(rng, rng.int(3, 6), p);
    const { q, r } = P.divmod(a, m, p);
    return {
      drill: 'poly-mod',
      seed,
      kind: 'poly',
      hint: 'e.g. 2x + 1',
      prompt: `In $\\mathbb{Z}_{${p}}[x]$, compute the remainder of $a(x)$ divided by $m(x)$.`,
      display: `a(x) = ${P.toTex(a)},\\qquad m(x) = ${P.toTex(m)}`,
      check: polyCheck(r, p),
      answer: P.toText(r),
      solution: [
        `Long division (coefficients mod $${p}$): $a(x) = (${P.toTex(q)}) \\cdot m(x) + (${P.toTex(r)})$.`,
        `$R_{m(x)}(a(x)) = ${P.toTex(r)}$.`,
      ],
    };
  },
};

const polyRoots: Drill = {
  id: 'poly-roots',
  title: 'Roots and irreducibility over $\\mathbb{Z}_p$',
  chapter: 5,
  taskType: 'roots-irreducibility',
  generate: (rng, seed) => {
    const p = rng.pick([3, 5, 7]);
    const a = randomPoly(rng, rng.int(2, 3), p);
    if (rng.chance(0.5)) {
      const rs = [...P.roots(a, p)];
      return {
        drill: 'poly-roots',
        seed,
        kind: 'ints',
        hint: 'roots separated by commas, or ∅',
        prompt: `Find all roots of $a(x)$ in $\\mathbb{Z}_{${p}}$.`,
        display: `a(x) = ${P.toTex(a)} \\in \\mathbb{Z}_{${p}}[x]`,
        check: intSetCheck(rs),
        answer: rs.join(', ') || '∅',
        solution: [
          `Evaluate at every $\\alpha \\in \\mathbb{Z}_{${p}}$: ${Array.from({ length: p }, (_, x) => `$a(${x}) = ${P.evaluate(a, x, p)}$`).join(', ')}.`,
          `Roots: $${setTexOf(rs)}$`,
        ],
      };
    }
    const irr = P.isIrreducible(a, p);
    const rs = P.roots(a, p);
    return {
      drill: 'poly-roots',
      seed,
      kind: 'single',
      options: ['irreducible', 'reducible'],
      hint: 'choose one',
      prompt: `Is $a(x)$ irreducible over $\\mathbb{Z}_{${p}}$?`,
      answer: irr ? 'irreducible' : 'reducible',
      display: `a(x) = ${P.toTex(a)}`,
      check: (answer) =>
        answer === (irr ? 'irreducible' : 'reducible')
          ? { correct: true, message: 'Correct.' }
          : {
              correct: false,
              message: irr
                ? 'It has degree ≤ 3 and no root, so it is irreducible (Cor. 5.30).'
                : `$${rs[0]}$ is a root, so $(x - ${rs[0]})$ divides it.`,
            },
      solution: [
        `Degree ${P.degree(a)} ≤ 3: irreducible iff no root (Corollary 5.30).`,
        rs.length ? `Roots: $${setTexOf([...rs])}$ — reducible.` : 'No roots — irreducible.',
      ],
    };
  },
};

const IRREDUCIBLE_QUADRATICS: Readonly<Record<number, readonly P.Poly[]>> = {
  2: [[1, 1, 1]],
  3: [
    [1, 0, 1],
    [2, 1, 1],
    [2, 2, 1],
  ],
  5: [
    [2, 0, 1],
    [3, 0, 1],
    [1, 1, 1],
    [2, 1, 1],
  ],
  7: [
    [1, 0, 1],
    [1, 1, 1],
    [3, 1, 1],
  ],
};

const fieldInverse: Drill = {
  id: 'field-inverse',
  title: 'Inverses in $\\mathbb{Z}_p[x]_{m(x)}$',
  chapter: 5,
  taskType: 'extension-fields',
  generate: (rng, seed) => {
    const p = rng.pick([2, 3, 5, 7]);
    const m = rng.pick(IRREDUCIBLE_QUADRATICS[p]).filter(() => true);
    const mm = P.isIrreducible(m, p) ? m : [1, 1, 1];
    let a: P.Poly;
    do a = P.normalize([rng.int(0, p - 1), rng.int(0, p - 1)], p);
    while (a.length === 0);
    const inv = P.inverseMod(a, mm, p) as P.Poly;
    return {
      drill: 'field-inverse',
      seed,
      kind: 'poly',
      hint: 'bx + c',
      prompt: `$m(x)$ is irreducible, so $\\mathbb{Z}_{${p}}[x]_{m(x)}$ is a field. Compute the inverse of $a(x)$.`,
      display: `m(x) = ${P.toTex(mm)},\\qquad a(x) = ${P.toTex(a)}`,
      check: polyCheck(inv, p),
      answer: P.toText(inv),
      solution: fieldInverseSteps(a, mm, p, inv),
    };
  },
};

/** Worked steps for the inverse of a polynomial of degree ≤ 1 modulo a quadratic. */
function fieldInverseSteps(a: P.Poly, m: P.Poly, p: number, inv: P.Poly): string[] {
  const check = `Check: $(${P.toTex(a)})(${P.toTex(inv)}) = ${P.toTex(P.mul(a, inv, p))} \\equiv_{m(x)} ${P.toTex(P.mulMod(a, inv, m, p))}$.`;
  if (P.degree(a) === 0) {
    return [
      `$a(x) = ${P.toTex(a)}$ is a constant, so its inverse is the inverse of $${a[0]}$ in $\\mathbb{Z}_{${p}}$: $${P.toTex(inv)}$.`,
      check,
    ];
  }
  const { q, r } = P.divmod(m, a, p);
  const k = r[0];
  const kInv = modInverse(k, p) as number;
  const minusQ = P.sub([], q, p);
  return [
    `Divide $m(x)$ by $a(x)$: $${P.toTex(m)} = (${P.toTex(q)}) \\cdot (${P.toTex(a)}) + ${k}$.`,
    `Modulo $m(x)$ this says $${k} \\equiv_{m(x)} -(${P.toTex(q)}) \\cdot a(x) = (${P.toTex(minusQ)}) \\cdot a(x)$.`,
    k === 1
      ? `So $a(x)^{-1} = ${P.toTex(minusQ)}$.`
      : `Multiply by $${k}^{-1} = ${kInv}$ in $\\mathbb{Z}_{${p}}$: $a(x)^{-1} = ${kInv} \\cdot (${P.toTex(minusQ)}) = ${P.toTex(inv)}$.`,
    check,
  ];
}

const codeDistance: Drill = {
  id: 'code-distance',
  title: 'Minimum distance of a code',
  chapter: 5,
  taskType: 'codes',
  generate: (rng, seed) => {
    const n = rng.int(5, 7);
    const size = rng.int(3, 5);
    const words = new Set<string>();
    while (words.size < size)
      words.add(Array.from({ length: n }, () => (rng.chance(0.5) ? '1' : '0')).join(''));
    const code = [...words];
    const md = minimumDistance(code) as { d: number; pair: readonly [string, string] };
    const t = Math.floor((md.d - 1) / 2);
    return {
      drill: 'code-distance',
      seed,
      kind: 'int',
      hint: 'a positive integer',
      prompt: 'What is the minimum distance of the binary code $\\mathcal{C}$?',
      display: `\\mathcal{C} = \\{${code.join(', ')}\\}`,
      check: intCheck(md.d),
      answer: String(md.d),
      solution: [
        `Closest pair: $${md.pair[0]}$ and $${md.pair[1]}$ differ in ${md.d} position${md.d === 1 ? '' : 's'}.`,
        `So $d_{\\min} = ${md.d}$ and the code corrects $t = ${t}$ error${t === 1 ? '' : 's'} (Theorem 5.41).`,
      ],
    };
  },
};

// ───────────────────────────── chapter 6 drills ─────────────────────────────

function randomFormula(rng: Rng, depth: number, names: readonly string[]): prop.Formula {
  if (depth === 0 || rng.chance(0.2)) {
    const atom: prop.Formula = { kind: 'atom', name: rng.pick(names) };
    return rng.chance(0.3) ? { kind: 'not', f: atom } : atom;
  }
  const kind = rng.pick(['and', 'or', 'imp', 'imp', 'iff', 'not'] as const);
  if (kind === 'not') return { kind: 'not', f: randomFormula(rng, depth - 1, names) };
  return { kind, l: randomFormula(rng, depth - 1, names), r: randomFormula(rng, depth - 1, names) };
}

function assignmentTex(a: prop.Assignment): string {
  return [...a.entries()].map(([k, v]) => `${k} = ${v ? 1 : 0}`).join(',\\ ');
}

const normalForm: Drill = {
  id: 'normal-form',
  title: 'Find an equivalent CNF / DNF',
  chapter: 6,
  taskType: 'normal-forms',
  generate: (rng, seed) => {
    const names = ['A', 'B', 'C'];
    let f: prop.Formula;
    do f = randomFormula(rng, 2, names);
    while (
      prop.atoms(f).length < 2 ||
      prop.asCnf(f) ||
      prop.tautology(f).holds ||
      !prop.satisfying(f)
    );
    const target = rng.pick(['CNF', 'DNF'] as const);
    return {
      drill: 'normal-form',
      seed,
      kind: 'formula',
      hint: 'e.g. (A ∨ ¬B) ∧ C — use ¬ ∧ ∨ or ! & |',
      prompt: `Give a formula in ${target} that is equivalent to $F$.`,
      answer: (target === 'DNF' ? prop.canonicalDnf(f) : prop.canonicalCnf(f))
        .replace(/\\neg /g, '¬')
        .replace(/\\wedge/g, '∧')
        .replace(/\\vee/g, '∨'),
      display: `F = ${prop.toTex(f)}`,
      check: (answer) => {
        const r = prop.parseFormula(answer);
        if (!r.ok) return { correct: false, message: `Could not parse: ${r.error}.` };
        const inForm = target === 'CNF' ? prop.asCnf(r.formula) : prop.asDnf(r.formula);
        const eq = prop.equivalent(r.formula, f);
        if (!eq.holds)
          return {
            correct: false,
            message: `Not equivalent: under $${assignmentTex(eq.witness)}$ your formula is ${prop.evaluate(r.formula, eq.witness) ? 'true' : 'false'} but $F$ is ${prop.evaluate(f, eq.witness) ? 'true' : 'false'}.`,
          };
        if (!inForm)
          return {
            correct: false,
            message: `Equivalent, but not in ${target} (${target === 'CNF' ? 'a conjunction of disjunctions of literals' : 'a disjunction of conjunctions of literals'}).`,
          };
        return { correct: true, message: `Correct — equivalent and in ${target}.` };
      },
      solution: [
        `From the function table (${target === 'DNF' ? 'one term per 1-row' : 'one clause per 0-row'}):`,
        `$${target === 'DNF' ? prop.canonicalDnf(f) : prop.canonicalCnf(f)}$`,
        'Shorter equivalent answers are of course also correct.',
      ],
    };
  },
};

const truthTableDrill: Drill = {
  id: 'truth-table',
  title: 'Tautology, satisfiable or unsatisfiable?',
  chapter: 6,
  taskType: 'propositional-semantics',
  generate: (rng, seed) => {
    const names = ['A', 'B', 'C'];
    let f = randomFormula(rng, 3, names);
    for (let i = 0; i < 50 && prop.atoms(f).length < 3; i++) f = randomFormula(rng, 3, names);
    const taut = prop.tautology(f);
    const tt = prop.truthTable([f]);
    const rowsText = tt.rows
      .map(
        (r) =>
          `${tt.atoms.map((x) => (r.assignment.get(x) ? 1 : 0)).join('')}\\mapsto ${r.values[0] ? 1 : 0}`,
      )
      .join(',\\ ');
    const model = prop.satisfying(f);
    const truth = taut.holds
      ? 'tautology'
      : model
        ? 'satisfiable, not a tautology'
        : 'unsatisfiable';
    return {
      drill: 'truth-table',
      seed,
      kind: 'single',
      options: ['tautology', 'satisfiable, not a tautology', 'unsatisfiable'],
      hint: 'choose one',
      prompt: 'Classify the formula $F$.',
      answer: truth,
      display: `F = ${prop.toTex(f)}`,
      check: (answer) =>
        answer === truth
          ? { correct: true, message: 'Correct.' }
          : { correct: false, message: `It is ${truth}.` },
      solution: [
        `Truth table (values of $${tt.atoms.join(', ')}$ $\\mapsto$ $F$): $${rowsText}$.`,
        taut.holds
          ? 'Every row gives $1$, so $F$ is a tautology.'
          : `False under $${assignmentTex(taut.witness)}$, so not a tautology.`,
        model
          ? `True under $${assignmentTex(model)}$, so satisfiable.`
          : 'Every row gives $0$, so $F$ is unsatisfiable.',
      ],
    };
  },
};

const resolutionDrill: Drill = {
  id: 'resolution',
  title: 'Resolution steps',
  chapter: 6,
  taskType: 'resolution',
  generate: (rng, seed) => {
    const names = ['A', 'B', 'C', 'D'];
    const lit = () => (rng.chance(0.5) ? '¬' : '') + rng.pick(names);
    let k1: prop.Clause;
    let k2: prop.Clause;
    do {
      k1 = prop.clause(Array.from({ length: rng.int(1, 3) }, lit));
      const pivot = rng.pick(k1);
      k2 = prop.clause([prop.negateLiteral(pivot), ...Array.from({ length: rng.int(0, 2) }, lit)]);
    } while (
      prop.resolvents(k1, k2).length === 0 ||
      k1.some((l) => k1.includes(prop.negateLiteral(l)))
    );
    const rs = prop.resolvents(k1, k2);
    return {
      drill: 'resolution',
      seed,
      kind: 'clause',
      hint: '{A, ¬C} — or {} for the empty clause',
      prompt: 'Give a resolvent of the two clauses.',
      answer: `{${rs[0].join(', ')}}`,
      display: `K_1 = ${prop.clauseTex(k1)},\\qquad K_2 = ${prop.clauseTex(k2)}`,
      check: (answer) => {
        const k = prop.parseClause(answer);
        if (!k) return unreadable('a clause such as {A, ¬B}');
        const v = prop.checkResolutionStep(k1, k2, k);
        if (v.holds) return { correct: true, message: 'Correct — a valid resolvent.' };
        const w = v.witness;
        if (w.reason === 'two-pairs-at-once')
          return {
            correct: false,
            message:
              'You eliminated two complementary pairs at once — a single resolution step removes exactly one literal and its negation.',
          };
        return {
          correct: false,
          message: `Not a resolvent. Valid resolvents: ${'expected' in w ? w.expected.map((c) => `$${prop.clauseTex(c)}$`).join(', ') : ''}.`,
        };
      },
      solution: [
        `Pick a literal $L \\in K_1$ with $\\neg L \\in K_2$ and form $(K_1 \\setminus \\{L\\}) \\cup (K_2 \\setminus \\{\\neg L\\})$.`,
        `Resolvents: ${rs.map((c) => `$${prop.clauseTex(c)}$`).join(', ')}`,
      ],
    };
  },
};

const PRED_TEMPLATES: readonly string[] = [
  '∀x P(x, y) ∧ ∃y Q(y, x)',
  '∃x (P(x, x) → ∀y P(x, y))',
  'Q(x) ∧ ∀x (P(f(f(y))) ∨ ∃y Q(y))',
  '∀x P(f(x), y) ∧ ∃y Q(x, g(y))',
  '∀z (P(x, z) → ∃x Q(x, z, y))',
  '∃y ∀x (P(x, y) ∨ Q(z)) ∧ R(y)',
  '∀x ∃y (P(x, y, z) ∧ ¬P(x, y, w))',
  '(∀x P(x)) ∧ ∃y Q(f(x, y), y)',
  'P(y) → ∀y (Q(y) ∨ ∃x R(x, y, z))',
  '∃x ∀y (P(x, y) ↔ ¬P(y, y)) ∧ Q(x)',
  '∀x (P(x) ∧ Q(x, g(y))) ∧ ∃y Q(y, x)',
  '∃z (P(z, f(x)) ∧ ∀x Q(x, z)) ∨ R(w)',
];

const freeVars: Drill = {
  id: 'free-vars',
  title: 'Which symbols occur free?',
  chapter: 6,
  taskType: 'free-variables',
  generate: (rng, seed) => {
    const src = rng.pick(PRED_TEMPLATES);
    const r = pred.parsePredicate(src);
    if (!r.ok) throw new Error(r.error);
    const free = [...pred.freeSymbolNames(r.formula)].sort();
    return {
      drill: 'free-vars',
      seed,
      kind: 'names',
      hint: 'e.g. P, f, x — predicate and function symbols and free variables',
      prompt:
        'List all symbols that occur free in $F$: predicate symbols, function symbols (including constants), and variables with a free occurrence.',
      answer: pred.freeSymbolNames(r.formula).join(', '),
      display: `F = ${pred.predicateTex(r.formula)}`,
      check: (answer) => {
        const t = answer
          .trim()
          .replace(/^\{|\}$/g, '')
          .trim();
        const got =
          t === '' || t === '∅' ? [] : [...new Set(t.split(/[\s,;]+/).filter(Boolean))].sort();
        if (got.some((g) => !/^[A-Za-z][0-9]*$/.test(g)))
          return unreadable('symbol names such as P, f, x');
        if (got.join() === free.join()) return { correct: true, message: 'Correct.' };
        const missing = free.filter((x) => !got.includes(x));
        const extra = got.filter((x) => !free.includes(x));
        return {
          correct: false,
          message: `Not quite: ${[
            missing.length ? `missing $${missing.join(', ')}$` : '',
            extra.length ? `not free: $${extra.join(', ')}$` : '',
          ]
            .filter(Boolean)
            .join('; ')}. Free symbols are underlined in the solution.`,
        };
      },
      solution: [
        `$${pred.predicateTex(r.formula, true)}$`,
        `Free symbols: ${pred.freeSymbolsText(r.formula)}.`,
        'Predicate and function symbols are always free (§6.6.3). A variable occurrence is bound if it lies inside the scope of a quantifier for the same variable; quantifiers bind as tightly as $\\neg$.',
      ],
    };
  },
};

export const DRILLS: readonly Drill[] = [
  setCardinality,
  relationPower,
  relationProperties,
  hasseCovers,
  posetElements,
  modpow,
  gcdDrill,
  phiDrill,
  crtDrill,
  groupOrder,
  polyMod,
  polyRoots,
  fieldInverse,
  codeDistance,
  normalForm,
  truthTableDrill,
  resolutionDrill,
  freeVars,
];

export function makeExercise(drillId: string, seed: number): Exercise {
  const drill = DRILLS.find((d) => d.id === drillId);
  if (!drill) throw new Error(`unknown drill ${drillId}`);
  return drill.generate(createRng(seed), seed);
}
