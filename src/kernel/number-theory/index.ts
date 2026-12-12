/**
 * Number theory (script ch. 4 and §5.3.8) with step-by-step traces, so the UI
 * can show *why* a result holds. All arithmetic uses safe integers or bigint.
 */

/** Remainder R_m(a) in {0, …, m−1} (Theorem 4.1), also for negative a. */
export function mod(a: number, m: number): number {
  return ((a % m) + m) % m;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : Math.abs((a / gcd(a, b)) * b);
}

export interface EuclidRow {
  readonly a: number;
  readonly b: number;
  readonly q: number;
  readonly r: number;
  /** Bézout coefficients u, v with u·a₀ + v·b₀ = a at this row. */
  readonly u: number;
  readonly v: number;
}

export interface ExtendedEuclid {
  readonly gcd: number;
  readonly u: number;
  readonly v: number;
  readonly rows: readonly EuclidRow[];
}

/** Extended Euclid: gcd(a, b) = u·a + v·b (Corollary 4.5), with the table. */
export function extendedEuclid(a0: number, b0: number): ExtendedEuclid {
  let [a, b] = [a0, b0];
  let [u0, v0, u1, v1] = [1, 0, 0, 1];
  const rows: EuclidRow[] = [];
  while (b !== 0) {
    const q = Math.floor(a / b);
    const r = a - q * b;
    rows.push({ a, b, q, r, u: u0, v: v0 });
    [a, b] = [b, r];
    [u0, u1] = [u1, u0 - q * u1];
    [v0, v1] = [v1, v0 - q * v1];
  }
  rows.push({ a, b: 0, q: 0, r: 0, u: u0, v: v0 });
  const sign = a < 0 ? -1 : 1;
  return { gcd: a * sign, u: u0 * sign, v: v0 * sign, rows };
}

/** a⁻¹ mod m, or undefined if gcd(a, m) ≠ 1 (Lemma 4.18). */
export function modInverse(a: number, m: number): number | undefined {
  const { gcd: g, u } = extendedEuclid(mod(a, m), m);
  return g === 1 ? mod(u, m) : undefined;
}

/** R_m(a^e) by square-and-multiply, exact via bigint. */
export function modPow(a: number, e: number | bigint, m: number): number {
  if (m === 1) return 0;
  let base = BigInt(mod(a, m));
  let exp = BigInt(e);
  const M = BigInt(m);
  let result = 1n;
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % M;
    base = (base * base) % M;
    exp >>= 1n;
  }
  return Number(result);
}

/** Prime factorization as [prime, exponent] pairs, ascending. */
export function factorize(n: number): readonly (readonly [number, number])[] {
  const result: [number, number][] = [];
  let rest = Math.abs(n);
  for (let p = 2; p * p <= rest; p++) {
    let e = 0;
    while (rest % p === 0) {
      rest /= p;
      e++;
    }
    if (e > 0) result.push([p, e]);
  }
  if (rest > 1) result.push([rest, 1]);
  return result;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false;
  return true;
}

/** Euler's φ via Lemma 5.12. */
export function phi(n: number): number {
  return factorize(n).reduce((acc, [p, e]) => acc * (p - 1) * p ** (e - 1), n === 1 ? 1 : 1);
}

export function formatFactorization(n: number): string {
  return factorize(n)
    .map(([p, e]) => (e === 1 ? `${p}` : `${p}^{${e}}`))
    .join(' \\cdot ');
}

/** Multiplicative order of a modulo m, or undefined if gcd(a, m) ≠ 1. */
export function multiplicativeOrder(a: number, m: number): number | undefined {
  if (gcd(a, m) !== 1) return undefined;
  let x = mod(a, m);
  for (let k = 1; k <= m; k++) {
    if (x === 1 % m) return k;
    x = (x * a) % m;
  }
  return undefined;
}

export interface PowStep {
  readonly tex: string;
}

/**
 * R_m(a^e) with an explained reduction: base reduction, exponent reduction by
 * Fermat–Euler (Corollary 5.14) when gcd(a, m) = 1, then square-and-multiply.
 */
export function explainModPow(
  a: number,
  e: bigint,
  m: number,
): { result: number; steps: readonly PowStep[] } {
  const steps: PowStep[] = [];
  const base = mod(a, m);
  if (base !== a)
    steps.push({
      tex: `${a} \\equiv_{${m}} ${base}, \\text{ so } R_{${m}}(${a}^{${e}}) = R_{${m}}(${base}^{${e}})`,
    });
  let exp = e;
  if (gcd(base, m) === 1 && m > 1) {
    const f = phi(m);
    const reduced = exp % BigInt(f);
    steps.push({
      tex: `\\gcd(${base}, ${m}) = 1,\\ \\varphi(${m}) = ${f} \\Rightarrow ${base}^{${f}} \\equiv_{${m}} 1 \\text{ (Cor. 5.14)}`,
    });
    if (reduced !== exp) {
      steps.push({
        tex: `${e} \\equiv_{${f}} ${reduced} \\Rightarrow ${base}^{${e}} \\equiv_{${m}} ${base}^{${reduced}}`,
      });
      exp = reduced;
    }
  } else if (m > 1) {
    steps.push({
      tex: `\\gcd(${base}, ${m}) = ${gcd(base, m)} \\neq 1: \\text{ no exponent reduction by Euler — use CRT or periodicity}`,
    });
  }
  const result = modPow(base, exp, m);
  steps.push({ tex: `${base}^{${exp}} \\equiv_{${m}} ${result} \\text{ (square-and-multiply)}` });
  return { result, steps };
}

export interface CrtSolution {
  readonly solvable: boolean;
  /** Smallest non-negative solution and the modulus of the solution class. */
  readonly x?: number;
  readonly modulus?: number;
  readonly steps: readonly string[];
}

/**
 * Solves x ≡ a_i (mod m_i) for arbitrary (not necessarily coprime) moduli by
 * merging congruences pairwise; for coprime moduli this is Theorem 4.19.
 */
export function solveCrt(residues: readonly number[], moduli: readonly number[]): CrtSolution {
  const steps: string[] = [];
  let x = mod(residues[0], moduli[0]);
  let M = moduli[0];
  for (let i = 1; i < moduli.length; i++) {
    const a = mod(residues[i], moduli[i]);
    const m = moduli[i];
    const g = gcd(M, m);
    if (mod(a - x, g) !== 0) {
      steps.push(
        `x \\equiv_{${M}} ${x} \\text{ and } x \\equiv_{${m}} ${a} \\text{ contradict each other modulo } \\gcd(${M}, ${m}) = ${g}`,
      );
      return { solvable: false, steps };
    }
    // x + M·t ≡ a (mod m)  ⇔  (M/g)·t ≡ (a − x)/g (mod m/g)
    const mg = m / g;
    const inv = modInverse(mod(M / g, mg), mg) ?? 0;
    const t = mod(((a - x) / g) * inv, mg);
    const newM = lcm(M, m);
    const newX = mod(x + M * t, newM);
    steps.push(
      g === 1
        ? `x \\equiv_{${M}} ${x},\\ x \\equiv_{${m}} ${a} \\Rightarrow x \\equiv_{${newM}} ${newX}`
        : `x \\equiv_{${M}} ${x},\\ x \\equiv_{${m}} ${a} \\ (\\gcd = ${g}, \\text{ consistent}) \\Rightarrow x \\equiv_{${newM}} ${newX}`,
    );
    x = newX;
    M = newM;
  }
  return { solvable: true, x, modulus: M, steps };
}
