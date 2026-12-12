/**
 * Polynomials over Z_p (p prime): coefficient arrays, lowest degree first,
 * always normalized (no trailing zero coefficients; the zero polynomial is []).
 */
import { mod, modInverse } from '../number-theory';

export type Poly = readonly number[];

export function normalize(a: readonly number[], p: number): Poly {
  const out = a.map((c) => mod(c, p));
  while (out.length > 0 && out[out.length - 1] === 0) out.pop();
  return out;
}

export function degree(a: Poly): number {
  return a.length - 1; // −1 for the zero polynomial
}

export function isZero(a: Poly): boolean {
  return a.length === 0;
}

export function equals(a: Poly, b: Poly): boolean {
  return a.length === b.length && a.every((c, i) => c === b[i]);
}

export function add(a: Poly, b: Poly, p: number): Poly {
  const n = Math.max(a.length, b.length);
  return normalize(
    Array.from({ length: n }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0)),
    p,
  );
}

export function sub(a: Poly, b: Poly, p: number): Poly {
  const n = Math.max(a.length, b.length);
  return normalize(
    Array.from({ length: n }, (_, i) => (a[i] ?? 0) - (b[i] ?? 0)),
    p,
  );
}

export function scale(a: Poly, c: number, p: number): Poly {
  return normalize(
    a.map((x) => x * c),
    p,
  );
}

export function mul(a: Poly, b: Poly, p: number): Poly {
  if (isZero(a) || isZero(b)) return [];
  const out = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] = (out[i + j] + x * y) % p)));
  return normalize(out, p);
}

export interface DivResult {
  readonly q: Poly;
  readonly r: Poly;
}

/** Division with remainder (Theorem 5.25); b must be nonzero. */
export function divmod(a: Poly, b: Poly, p: number): DivResult {
  if (isZero(b)) throw new Error('division by the zero polynomial');
  const lcInv = modInverse(b[b.length - 1], p) as number;
  let r = [...a];
  const q = new Array<number>(Math.max(0, a.length - b.length + 1)).fill(0);
  while (r.length >= b.length && r.length > 0) {
    const shift = r.length - b.length;
    const c = mod(r[r.length - 1] * lcInv, p);
    q[shift] = c;
    r = [...sub(r, [...new Array<number>(shift).fill(0), ...scale(b, c, p)], p)];
  }
  return { q: normalize(q, p), r: normalize(r, p) };
}

export function monic(a: Poly, p: number): Poly {
  if (isZero(a)) return a;
  return scale(a, modInverse(a[a.length - 1], p) as number, p);
}

/** Monic gcd (Definition 5.29). */
export function gcdPoly(a: Poly, b: Poly, p: number): Poly {
  let [x, y] = [a, b];
  while (!isZero(y)) [x, y] = [y, divmod(x, y, p).r];
  return monic(x, p);
}

/** Extended Euclid: returns g = u·a + v·b with g monic. */
export function extendedGcdPoly(a: Poly, b: Poly, p: number): { g: Poly; u: Poly; v: Poly } {
  let [r0, r1] = [a, b];
  let [u0, u1]: Poly[] = [[1], []];
  let [v0, v1]: Poly[] = [[], [1]];
  while (!isZero(r1)) {
    const { q, r } = divmod(r0, r1, p);
    [r0, r1] = [r1, r];
    [u0, u1] = [u1, sub(u0, mul(q, u1, p), p)];
    [v0, v1] = [v1, sub(v0, mul(q, v1, p), p)];
  }
  const c = isZero(r0) ? 1 : (modInverse(r0[r0.length - 1], p) as number);
  return { g: scale(r0, c, p), u: scale(u0, c, p), v: scale(v0, c, p) };
}

export function evaluate(a: Poly, x: number, p: number): number {
  return a.reduceRight((acc, c) => mod(acc * x + c, p), 0);
}

export function roots(a: Poly, p: number): readonly number[] {
  return Array.from({ length: p }, (_, x) => x).filter((x) => evaluate(a, x, p) === 0);
}

/** All monic polynomials of exactly the given degree. */
export function monicPolys(deg: number, p: number): Poly[] {
  const out: Poly[] = [];
  const total = p ** deg;
  for (let k = 0; k < total; k++) {
    const coeffs: number[] = [];
    let rest = k;
    for (let i = 0; i < deg; i++) {
      coeffs.push(rest % p);
      rest = Math.floor(rest / p);
    }
    out.push([...coeffs, 1]);
  }
  return out;
}

/** Irreducibility witness: undefined if irreducible, else a nontrivial monic factor. */
export function nontrivialFactor(a: Poly, p: number): Poly | undefined {
  const d = degree(a);
  for (let k = 1; k <= Math.floor(d / 2); k++) {
    for (const f of monicPolys(k, p)) {
      if (isZero(divmod(a, f, p).r)) return f;
    }
  }
  return undefined;
}

export function isIrreducible(a: Poly, p: number): boolean {
  return degree(a) >= 1 && nontrivialFactor(a, p) === undefined;
}

/** Factorization into a constant times monic irreducibles (with multiplicity). */
export function factorPoly(a: Poly, p: number): { unit: number; factors: Poly[] } {
  if (isZero(a)) return { unit: 0, factors: [] };
  const unit = a[a.length - 1];
  let rest = monic(a, p);
  const factors: Poly[] = [];
  while (degree(rest) >= 1) {
    const f = nontrivialFactor(rest, p) ?? rest;
    factors.push(f);
    rest = divmod(rest, f, p).q;
  }
  return { unit, factors };
}

/** Multiplication in F[x]_{m(x)}. */
export function mulMod(a: Poly, b: Poly, m: Poly, p: number): Poly {
  return divmod(mul(a, b, p), m, p).r;
}

export function powMod(a: Poly, e: number, m: Poly, p: number): Poly {
  let result: Poly = divmod([1], m, p).r;
  let base = divmod(a, m, p).r;
  let k = e;
  while (k > 0) {
    if (k & 1) result = mulMod(result, base, m, p);
    base = mulMod(base, base, m, p);
    k >>= 1;
  }
  return result;
}

/** Inverse in F[x]_{m(x)} (Lemma 5.36), or undefined if gcd ≠ 1. */
export function inverseMod(a: Poly, m: Poly, p: number): Poly | undefined {
  const { g, u } = extendedGcdPoly(divmod(a, m, p).r, m, p);
  return equals(g, [1]) ? divmod(u, m, p).r : undefined;
}

/** All elements of F[x]_{m(x)} (polynomials of degree < deg m). */
export function quotientElements(m: Poly, p: number): Poly[] {
  const d = degree(m);
  const out: Poly[] = [[]];
  for (let k = 0; k < d; k++)
    out.push(
      ...monicPolys(k, p).flatMap((f) =>
        Array.from({ length: p - 1 }, (_, c) => scale(f, c + 1, p)),
      ),
    );
  return out;
}

/** TeX rendering in the variable `x` (e.g. `2x^{2} + x + 1`). */
export function toTex(a: Poly, variable = 'x'): string {
  if (isZero(a)) return '0';
  const terms: string[] = [];
  for (let i = a.length - 1; i >= 0; i--) {
    const c = a[i];
    if (c === 0) continue;
    const coeff = c === 1 && i > 0 ? '' : `${c}`;
    const power = i === 0 ? '' : i === 1 ? variable : `${variable}^{${i}}`;
    terms.push(`${coeff}${power}`);
  }
  return terms.join(' + ');
}

/** Plain-text rendering, e.g. `2x^2 + x + 1`. */
export function toText(a: Poly, variable = 'x'): string {
  return toTex(a, variable).replace(/\{(\d+)\}/g, '$1');
}

/**
 * Parses `2x^3 + x - 4`, `x2+1` (x2 = x^2), `3` over Z_p. Returns undefined
 * for malformed input. Accepts `*`, spaces and unicode superscripts.
 */
export function parsePoly(source: string, p: number, variable = 'x'): Poly | undefined {
  const sup: Record<string, string> = {
    '⁰': '0',
    '¹': '1',
    '²': '2',
    '³': '3',
    '⁴': '4',
    '⁵': '5',
    '⁶': '6',
    '⁷': '7',
    '⁸': '8',
    '⁹': '9',
  };
  let s = source.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((ch) => sup[ch]).join(''));
  s = s.replace(/\s+/g, '').replace(/\*/g, '').replace(/−/g, '-');
  if (s === '') return undefined;
  if (!/^[+-]/.test(s)) s = '+' + s;
  const termRe = new RegExp(`^([+-])(\\d*)(${variable}(?:\\^?(\\d+))?)?`);
  const coeffs: number[] = [];
  while (s.length > 0) {
    const m = termRe.exec(s);
    if (!m || m[0].length <= 1) return undefined;
    const [, sign, num, varPart, exp] = m;
    if (!num && !varPart) return undefined;
    const c = (num ? Number(num) : 1) * (sign === '-' ? -1 : 1);
    const e = varPart ? (exp ? Number(exp) : 1) : 0;
    if (e > 64) return undefined;
    coeffs[e] = (coeffs[e] ?? 0) + c;
    s = s.slice(m[0].length);
  }
  return normalize(
    Array.from({ length: coeffs.length }, (_, i) => coeffs[i] ?? 0),
    p,
  );
}
