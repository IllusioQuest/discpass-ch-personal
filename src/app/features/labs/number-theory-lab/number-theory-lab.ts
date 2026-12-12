import { Component, computed, signal } from '@angular/core';
import {
  explainModPow,
  extendedEuclid,
  factorize,
  gcd,
  isPrime,
  modInverse,
  modPow,
  phi,
  solveCrt,
} from '@kernel/number-theory';
import { MathTex } from '../../../ui/math/math';

type Tab = 'euclid' | 'power' | 'crt' | 'phi' | 'rsa';

const LIMIT = 1_000_000_000;

function readInt(value: string, min = -LIMIT, max = LIMIT): number | undefined {
  const t = value.trim();
  if (!/^-?\d+$/.test(t)) return undefined;
  const n = Number(t);
  return n >= min && n <= max ? n : undefined;
}

@Component({
  selector: 'app-number-theory-lab',
  imports: [MathTex],
  templateUrl: './number-theory-lab.html',
})
export class NumberTheoryLab {
  protected readonly tab = signal<Tab>('euclid');
  protected readonly tabs: readonly { id: Tab; label: string }[] = [
    { id: 'euclid', label: 'gcd & inverse' },
    { id: 'power', label: 'R_m(a^b)' },
    { id: 'crt', label: 'CRT' },
    { id: 'phi', label: 'φ & primes' },
    { id: 'rsa', label: 'RSA' },
  ];

  // gcd / inverse
  protected readonly ea = signal('1188');
  protected readonly eb = signal('954');
  protected readonly euclid = computed(() => {
    const a = readInt(this.ea(), 0);
    const b = readInt(this.eb(), 0);
    if (a === undefined || b === undefined || (a === 0 && b === 0)) return undefined;
    const r = extendedEuclid(Math.max(a, b), Math.min(a, b));
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    return { r, big, small, inverse: small > 0 ? modInverse(small, big) : undefined };
  });

  // powers
  protected readonly pa = signal('3');
  protected readonly pe = signal('63');
  protected readonly pm = signal('14');
  protected readonly power = computed(() => {
    const a = readInt(this.pa(), 0);
    const m = readInt(this.pm(), 1, 1_000_000);
    const e = /^\d{1,40}$/.test(this.pe().trim()) ? BigInt(this.pe().trim()) : undefined;
    if (a === undefined || m === undefined || e === undefined) return undefined;
    const main = explainModPow(a, e, m);
    const parts = factorize(m);
    const crt =
      parts.length > 1 ? parts.map(([p, k]) => ({ q: p ** k, r: modPow(a, e, p ** k) })) : [];
    return { ...main, crt };
  });

  // CRT
  protected readonly crtRows = signal<{ a: string; m: string }[]>([
    { a: '2', m: '3' },
    { a: '4', m: '10' },
    { a: '6', m: '7' },
  ]);
  protected readonly crt = computed(() => {
    const rows = this.crtRows().map((r) => ({ a: readInt(r.a), m: readInt(r.m, 1, 100_000) }));
    if (rows.some((r) => r.a === undefined || r.m === undefined)) return undefined;
    const sol = solveCrt(
      rows.map((r) => r.a as number),
      rows.map((r) => r.m as number),
    );
    const coprime = rows.every((r, i) =>
      rows.every((s, j) => i >= j || gcd(r.m as number, s.m as number) === 1),
    );
    return { sol, coprime };
  });

  // phi
  protected readonly pn = signal('360');
  protected readonly phiResult = computed(() => {
    const n = readInt(this.pn(), 1, 10_000_000);
    if (n === undefined) return undefined;
    const f = factorize(n);
    return {
      n,
      prime: isPrime(n),
      factorTex:
        n === 1 ? '1' : f.map(([p, e]) => (e > 1 ? `${p}^{${e}}` : `${p}`)).join(' \\cdot '),
      phiTex: f
        .map(([p, e]) => `(${p}-1)${e > 1 ? `\\cdot ${p}^{${e - 1}}` : ''}`)
        .join(' \\cdot '),
      phi: phi(n),
    };
  });

  // RSA
  protected readonly rp = signal('5');
  protected readonly rq = signal('11');
  protected readonly re = signal('27');
  protected readonly rm = signal('7');
  protected readonly rsa = computed(() => {
    const p = readInt(this.rp(), 2, 10_000);
    const q = readInt(this.rq(), 2, 10_000);
    const e = readInt(this.re(), 1, 1_000_000);
    const m = readInt(this.rm(), 0);
    if ([p, q, e, m].some((x) => x === undefined)) return undefined;
    const P = p as number,
      Q = q as number,
      E = e as number,
      M = m as number;
    if (!isPrime(P) || !isPrime(Q) || P === Q) return { error: 'p and q must be distinct primes.' };
    const n = P * Q;
    const f = (P - 1) * (Q - 1);
    if (gcd(E, f) !== 1)
      return {
        error: `gcd(e, φ(n)) = gcd(${E}, ${f}) = ${gcd(E, f)} ≠ 1, so e has no inverse modulo φ(n) — no valid secret key.`,
      };
    if (M >= n) return { error: `The message must lie in ℤ_n = {0, …, ${n - 1}}.` };
    const d = modInverse(E, f) as number;
    const c = modPow(M, E, n);
    return { n, f, d, c, back: modPow(c, d, n), E, M };
  });

  protected setCrt(i: number, key: 'a' | 'm', value: string): void {
    this.crtRows.update((rows) => rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  }
  protected addCrt(): void {
    this.crtRows.update((rows) => [...rows, { a: '0', m: '11' }]);
  }
  protected removeCrt(i: number): void {
    this.crtRows.update((rows) => (rows.length > 2 ? rows.filter((_, j) => j !== i) : rows));
  }
}
