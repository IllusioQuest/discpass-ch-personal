/**
 * Finite algebras ⟨S; ∗⟩ given by an operation table, with axiom checks that
 * return witnesses (Definitions 5.3–5.7), and structure computations for
 * finite groups (orders, generators, subgroups — §5.3).
 */
import { fails, holds, type Verdict } from '../core';
import { gcd } from '../number-theory';
import { mulMod, quotientElements, toTex, type Poly, inverseMod } from './polynomial';

export interface FiniteAlgebra {
  /** Display labels (TeX), index = element. */
  readonly labels: readonly string[];
  /** table[a][b] = a ∗ b, as element indices. */
  readonly table: readonly (readonly number[])[];
  /** TeX name of the operation, e.g. `\oplus_{6}`. */
  readonly op: string;
  readonly name: string;
}

export function associativity(g: FiniteAlgebra): Verdict<readonly [number, number, number]> {
  const n = g.labels.length;
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++)
      for (let c = 0; c < n; c++)
        if (g.table[a][g.table[b][c]] !== g.table[g.table[a][b]][c])
          return fails([a, b, c] as const);
  return holds();
}

export function commutativity(g: FiniteAlgebra): Verdict<readonly [number, number]> {
  const n = g.labels.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      if (g.table[a][b] !== g.table[b][a]) return fails([a, b] as const);
  return holds();
}

/** The neutral element, if any. */
export function neutralElement(g: FiniteAlgebra): number | undefined {
  const n = g.labels.length;
  for (let e = 0; e < n; e++) {
    let ok = true;
    for (let a = 0; a < n && ok; a++) ok = g.table[e][a] === a && g.table[a][e] === a;
    if (ok) return e;
  }
  return undefined;
}

/** Inverse of a w.r.t. neutral e, or undefined. */
export function inverseOf(g: FiniteAlgebra, a: number, e: number): number | undefined {
  for (let b = 0; b < g.labels.length; b++)
    if (g.table[a][b] === e && g.table[b][a] === e) return b;
  return undefined;
}

export type GroupFailure =
  | { readonly axiom: 'associativity'; readonly triple: readonly [number, number, number] }
  | { readonly axiom: 'neutral' }
  | { readonly axiom: 'inverse'; readonly element: number; readonly neutral: number };

/** Monoid/group verdict with the first failing axiom as witness. */
export function classify(g: FiniteAlgebra): {
  kind: 'group' | 'monoid' | 'semigroup' | 'none';
  failure?: GroupFailure;
} {
  const assoc = associativity(g);
  if (!assoc.holds)
    return { kind: 'none', failure: { axiom: 'associativity', triple: assoc.witness } };
  const e = neutralElement(g);
  if (e === undefined) return { kind: 'semigroup', failure: { axiom: 'neutral' } };
  for (let a = 0; a < g.labels.length; a++) {
    if (inverseOf(g, a, e) === undefined)
      return { kind: 'monoid', failure: { axiom: 'inverse', element: a, neutral: e } };
  }
  return { kind: 'group' };
}

/** Order of an element in a finite group (Definition 5.12). */
export function elementOrder(g: FiniteAlgebra, a: number, e: number): number {
  let x = a;
  for (let k = 1; k <= g.labels.length; k++) {
    if (x === e) return k;
    x = g.table[x][a];
  }
  return Infinity;
}

/** ⟨a⟩ as a sorted list of elements. */
export function generated(g: FiniteAlgebra, generators: readonly number[], e: number): number[] {
  const set = new Set<number>([e]);
  const queue = [e];
  while (queue.length > 0) {
    const x = queue.pop() as number;
    for (const s of generators) {
      const y = g.table[x][s];
      if (!set.has(y)) {
        set.add(y);
        queue.push(y);
      }
    }
  }
  return [...set].sort((a, b) => a - b);
}

/** All subgroups of a finite group (as sorted element lists), smallest first. */
export function subgroups(g: FiniteAlgebra, e: number): number[][] {
  const key = (s: readonly number[]) => s.join(',');
  const found = new Map<string, number[]>();
  for (let a = 0; a < g.labels.length; a++) {
    const h = generated(g, [a], e);
    found.set(key(h), h);
  }
  let changed = true;
  while (changed) {
    changed = false;
    const current = [...found.values()];
    for (let i = 0; i < current.length; i++)
      for (let j = i + 1; j < current.length; j++) {
        const h = generated(g, [...current[i], ...current[j]], e);
        if (!found.has(key(h))) {
          found.set(key(h), h);
          changed = true;
        }
      }
  }
  return [...found.values()].sort((a, b) => a.length - b.length || a[0] - b[0]);
}

export function zn(n: number): FiniteAlgebra {
  return {
    name: `\\langle \\mathbb{Z}_{${n}}; \\oplus \\rangle`,
    op: `\\oplus_{${n}}`,
    labels: Array.from({ length: n }, (_, i) => `${i}`),
    table: Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => (a + b) % n)),
  };
}

export function znStar(n: number): FiniteAlgebra {
  const elems = Array.from({ length: n }, (_, i) => i).filter(
    (a) => gcd(a, n) === 1 && (n > 1 || a === 0),
  );
  const index = new Map(elems.map((a, i) => [a, i]));
  return {
    name: `\\langle \\mathbb{Z}_{${n}}^*; \\odot \\rangle`,
    op: `\\odot_{${n}}`,
    labels: elems.map(String),
    table: elems.map((a) => elems.map((b) => index.get((a * b) % n) as number)),
  };
}

export function directProduct(g: FiniteAlgebra, h: FiniteAlgebra): FiniteAlgebra {
  const pairs: [number, number][] = [];
  g.labels.forEach((_, a) => h.labels.forEach((__, b) => pairs.push([a, b])));
  const index = (a: number, b: number) => a * h.labels.length + b;
  return {
    name: `${g.name} \\times ${h.name}`,
    op: '\\star',
    labels: pairs.map(([a, b]) => `(${g.labels[a]},${h.labels[b]})`),
    table: pairs.map(([a1, b1]) =>
      pairs.map(([a2, b2]) => index(g.table[a1][a2], h.table[b1][b2])),
    ),
  };
}

/** Multiplicative group of the nonzero units of F[x]_{m(x)}. */
export function quotientUnits(m: Poly, p: number): FiniteAlgebra {
  const elems = quotientElements(m, p).filter(
    (a) => a.length > 0 && inverseMod(a, m, p) !== undefined,
  );
  const keyOf = (a: Poly) => a.join(',');
  const index = new Map(elems.map((a, i) => [keyOf(a), i]));
  return {
    name: `\\mathbb{Z}_{${p}}[x]_{${toTex(m)}}^*`,
    op: '\\cdot',
    labels: elems.map((a) => toTex(a)),
    table: elems.map((a) => elems.map((b) => index.get(keyOf(mulMod(a, b, m, p))) as number)),
  };
}

/** Symmetric group S3 (permutations of {1,2,3}), the smallest non-abelian group. */
export function s3(): FiniteAlgebra {
  const perms = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
  ];
  const key = (q: readonly number[]) => q.join('');
  const index = new Map(perms.map((q, i) => [key(q), i]));
  const compose = (a: number[], b: number[]) => a.map((_, i) => a[b[i]]); // (a∘b)(i) = a(b(i))
  const label = (q: number[]) => `[${q.map((v) => v + 1).join('')}]`;
  return {
    name: 'S_3',
    op: '\\circ',
    labels: perms.map(label),
    table: perms.map((a) => perms.map((b) => index.get(key(compose(a, b))) as number)),
  };
}

/** Hamming distance (Definition 5.37). */
export function hamming(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

/** Minimum distance with a witnessing pair (Definition 5.38). */
export function minimumDistance(
  code: readonly string[],
): { d: number; pair: readonly [string, string] } | undefined {
  let best: { d: number; pair: readonly [string, string] } | undefined;
  for (let i = 0; i < code.length; i++)
    for (let j = i + 1; j < code.length; j++) {
      const d = hamming(code[i], code[j]);
      if (!best || d < best.d) best = { d, pair: [code[i], code[j]] };
    }
  return best;
}
