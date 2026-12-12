/**
 * Binary relations on a finite set {0, …, n−1} as Boolean matrices
 * (§3.3–3.5). Every property check returns a witness on failure.
 */
import { fails, holds, type Verdict } from '../core';

export type Matrix = readonly (readonly boolean[])[];

export function empty(n: number): boolean[][] {
  return Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
}

export function fromPairs(n: number, pairs: readonly (readonly [number, number])[]): Matrix {
  const m = empty(n);
  for (const [a, b] of pairs) m[a][b] = true;
  return m;
}

export function toPairs(r: Matrix): [number, number][] {
  const out: [number, number][] = [];
  r.forEach((row, a) => row.forEach((v, b) => v && out.push([a, b])));
  return out;
}

export function equalRel(r: Matrix, s: Matrix): boolean {
  return r.every((row, a) => row.every((v, b) => v === s[a][b]));
}

export function identity(n: number): Matrix {
  return Array.from({ length: n }, (_, a) => Array.from({ length: n }, (__, b) => a === b));
}

/** ρ̂ (Definition 3.11). */
export function inverse(r: Matrix): Matrix {
  return r.map((row, a) => row.map((_, b) => r[b][a]));
}

/** ρ ∘ σ = ρσ: first ρ, then σ (Definition 3.12). */
export function compose(r: Matrix, s: Matrix): Matrix {
  const n = r.length;
  return Array.from({ length: n }, (_, a) =>
    Array.from({ length: n }, (__, c) => r[a].some((v, b) => v && s[b][c])),
  );
}

export function power(r: Matrix, k: number): Matrix {
  let result = r;
  for (let i = 1; i < k; i++) result = compose(result, r);
  return result;
}

export function union(r: Matrix, s: Matrix): Matrix {
  return r.map((row, a) => row.map((v, b) => v || s[a][b]));
}

export function intersection(r: Matrix, s: Matrix): Matrix {
  return r.map((row, a) => row.map((v, b) => v && s[a][b]));
}

export function subset(r: Matrix, s: Matrix): boolean {
  return r.every((row, a) => row.every((v, b) => !v || s[a][b]));
}

/** ρ* = ⋃_{n ≥ 1} ρⁿ (Definition 3.18) — no reflexive part added. */
export function transitiveClosure(r: Matrix): Matrix {
  const n = r.length;
  const m = r.map((row) => [...row]);
  for (let k = 0; k < n; k++)
    for (let a = 0; a < n; a++)
      if (m[a][k]) for (let b = 0; b < n; b++) if (m[k][b]) m[a][b] = true;
  return m;
}

export const reflexive = (r: Matrix): Verdict<number> => {
  const a = r.findIndex((row, i) => !row[i]);
  return a < 0 ? holds() : fails(a);
};

export const irreflexive = (r: Matrix): Verdict<number> => {
  const a = r.findIndex((row, i) => row[i]);
  return a < 0 ? holds() : fails(a);
};

export function symmetric(r: Matrix): Verdict<readonly [number, number]> {
  for (const [a, b] of toPairs(r)) if (!r[b][a]) return fails([a, b] as const);
  return holds();
}

export function antisymmetric(r: Matrix): Verdict<readonly [number, number]> {
  for (const [a, b] of toPairs(r)) if (a !== b && r[b][a]) return fails([a, b] as const);
  return holds();
}

export function transitive(r: Matrix): Verdict<readonly [number, number, number]> {
  const n = r.length;
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++)
      if (r[a][b])
        for (let c = 0; c < n; c++) if (r[b][c] && !r[a][c]) return fails([a, b, c] as const);
  return holds();
}

export interface PropertyReport {
  readonly reflexive: Verdict<number>;
  readonly irreflexive: Verdict<number>;
  readonly symmetric: Verdict<readonly [number, number]>;
  readonly antisymmetric: Verdict<readonly [number, number]>;
  readonly transitive: Verdict<readonly [number, number, number]>;
  readonly equivalence: boolean;
  readonly partialOrder: boolean;
  /** For a partial order: an incomparable pair, if any. */
  readonly incomparable?: readonly [number, number];
  readonly totalOrder: boolean;
}

export function incomparablePair(r: Matrix): readonly [number, number] | undefined {
  const n = r.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) if (!r[a][b] && !r[b][a]) return [a, b];
  return undefined;
}

export function properties(r: Matrix): PropertyReport {
  const refl = reflexive(r);
  const sym = symmetric(r);
  const anti = antisymmetric(r);
  const trans = transitive(r);
  const partialOrder = refl.holds && anti.holds && trans.holds;
  const incomparable = partialOrder ? incomparablePair(r) : undefined;
  return {
    reflexive: refl,
    irreflexive: irreflexive(r),
    symmetric: sym,
    antisymmetric: anti,
    transitive: trans,
    equivalence: refl.holds && sym.holds && trans.holds,
    partialOrder,
    incomparable,
    totalOrder: partialOrder && incomparable === undefined,
  };
}

/** Equivalence classes A/θ (assumes θ is an equivalence relation). */
export function classes(r: Matrix): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (let a = 0; a < r.length; a++) {
    if (seen.has(a)) continue;
    const cls = r[a].map((v, b) => (v ? b : -1)).filter((b) => b >= 0);
    cls.forEach((b) => seen.add(b));
    out.push(cls);
  }
  return out;
}

/** Cover pairs (a, b): b covers a (Definition 3.26) — the Hasse diagram edges. */
export function covers(r: Matrix): [number, number][] {
  const n = r.length;
  const lt = (a: number, b: number) => a !== b && r[a][b];
  const out: [number, number][] = [];
  for (let a = 0; a < n; a++)
    for (let b = 0; b < n; b++) {
      if (!lt(a, b)) continue;
      let direct = true;
      for (let c = 0; c < n && direct; c++) if (lt(a, c) && lt(c, b)) direct = false;
      if (direct) out.push([a, b]);
    }
  return out;
}

/** Hasse levels: length of the longest chain below each element. */
export function hasseLevels(r: Matrix): number[] {
  const n = r.length;
  const edges = covers(r);
  const level = new Array<number>(n).fill(0);
  for (let iter = 0; iter < n; iter++)
    for (const [a, b] of edges) level[b] = Math.max(level[b], level[a] + 1);
  return level;
}

export function minimal(r: Matrix, within: readonly number[] = r.map((_, i) => i)): number[] {
  return within.filter((a) => !within.some((b) => b !== a && r[b][a]));
}

export function maximal(r: Matrix, within: readonly number[] = r.map((_, i) => i)): number[] {
  return within.filter((a) => !within.some((b) => b !== a && r[a][b]));
}

export function least(
  r: Matrix,
  within: readonly number[] = r.map((_, i) => i),
): number | undefined {
  return within.find((a) => within.every((b) => r[a][b]));
}

export function greatest(
  r: Matrix,
  within: readonly number[] = r.map((_, i) => i),
): number | undefined {
  return within.find((a) => within.every((b) => r[b][a]));
}

export function upperBounds(r: Matrix, s: readonly number[]): number[] {
  return r.map((_, a) => a).filter((a) => s.every((b) => r[b][a]));
}

export function lowerBounds(r: Matrix, s: readonly number[]): number[] {
  return r.map((_, a) => a).filter((a) => s.every((b) => r[a][b]));
}

export function lub(r: Matrix, s: readonly number[]): number | undefined {
  return least(r, upperBounds(r, s));
}

export function glb(r: Matrix, s: readonly number[]): number | undefined {
  return greatest(r, lowerBounds(r, s));
}

/** Lattice check (Definition 3.32) with a pair lacking a meet or join. */
export function lattice(
  r: Matrix,
): Verdict<{ pair: readonly [number, number]; missing: 'meet' | 'join' }> {
  const n = r.length;
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) {
      if (glb(r, [a, b]) === undefined)
        return fails({ pair: [a, b] as const, missing: 'meet' as const });
      if (lub(r, [a, b]) === undefined)
        return fails({ pair: [a, b] as const, missing: 'join' as const });
    }
  return holds();
}

/** The divisibility relation on a list of positive integers. */
export function divisibility(values: readonly number[]): Matrix {
  return values.map((a) => values.map((b) => b % a === 0));
}
