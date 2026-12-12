/**
 * Generated number-theory tasks (Chapter 4 and §5.4): inverses (from a given
 * Bézout identity — the extended Euclidean algorithm is not exam material),
 * modular powers, linear congruences, the Chinese remainder theorem, RSA and
 * Diffie–Hellman.
 */
import type { Rng } from '../core';
import {
  explainModPow,
  extendedEuclid,
  gcd,
  isPrime,
  mod,
  modInverse,
  modPow,
  multiplicativeOrder,
  phi,
  formatFactorization,
  solveCrt,
} from '../number-theory';
import { byLevel, math, table, text, type Block, type TaskGenerator, type TaskPart } from './model';

/**
 * A Bézout identity v·c + u·m = 1 as TeX, coefficient of c first. Exams give
 * such an identity as a hint instead of asking for the extended Euclidean
 * algorithm; the inverse c⁻¹ ≡ₘ v can then be read off.
 */
export function bezout(c: number, m: number): { tex: string; v: number } {
  const e = extendedEuclid(m, c); // e.u·m + e.v·c = 1
  const term = (k: number, x: number, first: boolean) =>
    first
      ? `${k < 0 ? `(${k})` : k} \\cdot ${x}`
      : `${k < 0 ? '-' : '+'} ${Math.abs(k)} \\cdot ${x}`;
  return { tex: `${term(e.v, c, true)} ${term(e.u, m, false)} = 1`, v: e.v };
}

/** Solution lines that read an inverse off a given Bézout identity. */
function readOffInverse(c: number, m: number): Block[] {
  const { tex, v } = bezout(c, m);
  const inv = mod(v, m);
  return [
    text(
      `Reduce the given identity $${tex}$ modulo $${m}$: the multiple of $${m}$ vanishes, so $${v < 0 ? `(${v})` : v} \\cdot ${c} \\equiv_{${m}} 1$.`,
    ),
    math(`${c}^{-1} \\equiv_{${m}} ${v}${v === inv ? '' : ` \\equiv_{${m}} ${inv}`}`),
  ];
}

/** Square-and-multiply for R_m(a^e), as explanation blocks. */
export function squareAndMultiply(a: number, e: number, m: number): Block[] {
  const bits = e.toString(2);
  const rows: string[][] = [];
  let x = mod(a, m);
  const used: string[] = [];
  for (let i = 0; i < bits.length; i++) {
    const k = 2 ** i;
    const take = bits[bits.length - 1 - i] === '1';
    rows.push([`$${k}$`, `$${x}$`, take ? '✓' : '']);
    if (take) used.push(`${x}`);
    x = (x * x) % m;
  }
  const result = modPow(a, e, m);
  return [
    text(
      `$${e} = ${[...bits]
        .map((b, i) => (b === '1' ? 2 ** (bits.length - 1 - i) : 0))
        .filter((v) => v > 0)
        .join(' + ')}$, so square repeatedly and multiply the marked powers:`,
    ),
    table([`$k$`, `$R_{${m}}(${mod(a, m)}^{k})$`, 'used'], rows),
    math(`${mod(a, m)}^{${e}} \\equiv_{${m}} ${used.join(' \\cdot ')} \\equiv_{${m}} ${result}`),
  ];
}

// ───────────────────────────── computations ─────────────────────────────

export const numberComputationTask: TaskGenerator = {
  id: 'modular-arithmetic',
  title: 'Inverses, powers and congruences',
  chapter: 4,
  taskTypes: ['modular-inverse', 'modular-powers', 'euler-phi'],
  blurb:
    'A modular inverse read off a Bézout identity, a huge power via Fermat–Euler, and a linear congruence.',
  generate: (rng, seed, level) => {
    const L = byLevel(level, {
      'very-easy': { invM: [11, 30], pmods: [7, 11, 13], expDigits: [1, 1], parts: 2 },
      easy: { invM: [20, 60], pmods: [7, 11, 13, 17, 19], expDigits: [2, 3], parts: 3 },
      medium: {
        invM: [30, 120],
        pmods: [7, 11, 13, 17, 19, 15, 21, 24, 25, 33, 35, 36, 40],
        expDigits: [2, 6],
        parts: 3,
      },
      hard: {
        invM: [100, 400],
        pmods: [21, 24, 28, 33, 35, 36, 39, 40, 44, 45, 48, 55, 56, 63],
        expDigits: [6, 12],
        parts: 3,
      },
    });

    // (a) inverse, with a Bézout identity as hint
    let m = 0;
    let c = 0;
    do {
      m = rng.int(L.invM[0], L.invM[1]);
      c = rng.int(5, m - 1);
    } while (gcd(c, m) !== 1 || modInverse(c, m) === c || extendedEuclid(m, c).rows.length < 4);
    const inv = modInverse(c, m) as number;

    // (b) big power
    const mod3 = rng.pick(L.pmods);
    let base = 0;
    do base = rng.int(2, 3 * mod3);
    while (gcd(base, mod3) !== 1 || base % mod3 === 1 || base % mod3 === mod3 - 1);
    const expo =
      level === 'very-easy'
        ? BigInt(rng.int(20, 99))
        : BigInt(rng.int(10, 99)) * 10n ** BigInt(rng.int(L.expDigits[0], L.expDigits[1])) +
          BigInt(rng.int(1, 99));
    const pow = explainModPow(base, expo, mod3);

    // (c) linear congruence with gcd > 1; the reduced inverse comes with a hint if needed
    let la = 0;
    let lb = 0;
    let lm = 0;
    let d = 1;
    do {
      d = level === 'hard' ? rng.pick([4, 6, 8, 9, 10]) : rng.pick([2, 3, 4, 5, 6]);
      lm = d * (level === 'hard' ? rng.int(7, 15) : rng.int(3, 9));
      la = d * rng.int(1, lm / d - 1);
      lb = rng.chance(0.8) ? d * rng.int(1, lm / d - 1) : rng.int(1, lm - 1);
    } while (gcd(la, lm) !== d || mod(la, lm) === 0);
    const solvable = lb % d === 0;
    const red = { a: la / d, b: lb / d, m: lm / d };
    const redInv = solvable ? (modInverse(red.a, red.m) as number) : 0;
    const x0 = solvable ? mod(red.b * redInv, red.m) : 0;
    const sols = solvable ? Array.from({ length: d }, (_, k) => x0 + k * red.m) : [];
    const needsHint = solvable && red.m > 10 && red.a % red.m !== 1;

    const parts: TaskPart[] = [
      {
        label: 'a',
        prompt: [
          text(
            `Compute the multiplicative inverse of $${c}$ modulo $${m}$. You may use $${bezout(c, m).tex}$.`,
          ),
        ],
        solution: [
          ...readOffInverse(c, m),
          text(
            `Check: $${c} \\cdot ${inv} = ${c * inv} = ${Math.floor((c * inv) / m)} \\cdot ${m} + 1$.`,
          ),
        ],
      },
      {
        label: 'b',
        prompt: [text(`Compute $R_{${mod3}}(${base}^{${expo}})$.`)],
        solution: [
          text(
            isPrime(mod3)
              ? `$${mod3}$ is prime, so $\\varphi(${mod3}) = ${mod3 - 1}$.`
              : `$${mod3} = ${formatFactorization(mod3)}$, so $\\varphi(${mod3}) = ${phi(mod3)}$ (Lemma 5.12).`,
          ),
          ...pow.steps.map((st) => math(st.tex)),
          text(`So $R_{${mod3}}(${base}^{${expo}}) = ${pow.result}$.`),
        ],
      },
      {
        label: 'c',
        prompt: [
          text(
            `Find all $x \\in \\mathbb{Z}_{${lm}}$ with $${la}x \\equiv_{${lm}} ${lb}$.${needsHint ? ` You may use $${bezout(red.a, red.m).tex}$.` : ''}`,
          ),
        ],
        solution: solvable
          ? [
              text(
                `$\\gcd(${la}, ${lm}) = ${d}$ divides $${lb}$, so there are exactly $${d}$ solutions in $\\mathbb{Z}_{${lm}}$. Divide everything by $${d}$:`,
              ),
              math(`${red.a}x \\equiv_{${red.m}} ${red.b}`),
              text(
                red.m === 1
                  ? 'Every $x$ solves this.'
                  : `${needsHint ? 'From the given identity' : `Trying the candidates (the modulus is small)`}, $${red.a}^{-1} \\equiv_{${red.m}} ${redInv}$, so $x \\equiv_{${red.m}} ${red.b} \\cdot ${redInv} \\equiv_{${red.m}} ${x0}$.`,
              ),
              text(`Solutions in $\\mathbb{Z}_{${lm}}$: $x \\in \\{${sols.join(', ')}\\}$.`),
            ]
          : [
              text(
                `$\\gcd(${la}, ${lm}) = ${d}$ does not divide $${lb}$. Any solution would give $${lb} = ${la}x - k \\cdot ${lm}$, a multiple of $${d}$. So there is no solution.`,
              ),
            ],
      },
    ];
    return {
      generator: 'modular-arithmetic',
      seed,
      intro: [text('Answer the following without a calculator. Show your computations.')],
      parts: parts.slice(0, L.parts),
    };
  },
};

// ───────────────────────────── CRT ─────────────────────────────

const CRT_MODULI = [3, 4, 5, 7, 8, 9, 11, 13];

const pairwiseCoprime = (ms: readonly number[]) =>
  ms.every((x, i) => ms.every((y, j) => i >= j || gcd(x, y) === 1));

/** Solves k·x ≡_m b for x, as one sentence. */
const undisguise = (k: number, b: number, m: number, x: number): string =>
  `First solve $${k}x \\equiv_{${m}} ${b}$ for $x$: $${k}^{-1} \\equiv_{${m}} ${modInverse(k, m)}$, so $x \\equiv_{${m}} ${modInverse(k, m)} \\cdot ${b} \\equiv_{${m}} ${x}$.`;

export const crtTask: TaskGenerator = {
  id: 'crt-system',
  title: 'Chinese remainder theorem',
  chapter: 4,
  taskTypes: ['crt', 'modular-inverse'],
  blurb:
    'Solve a system of congruences with the construction from Theorem 4.19, then decide solvability for non-coprime moduli.',
  generate: (rng, seed, level) => {
    const L = byLevel(level, {
      'very-easy': { count: 2, pool: [3, 4, 5, 7], maxM: 35, disguises: 0, partB: false },
      easy: { count: 3, pool: [3, 4, 5, 7], maxM: 140, disguises: 0, partB: true },
      medium: { count: 3, pool: CRT_MODULI, maxM: 1000, disguises: 1, partB: true },
      hard: { count: 3, pool: [5, 7, 8, 9, 11, 13, 16, 17], maxM: 2500, disguises: 2, partB: true },
    });
    let ms: number[] = [];
    do
      ms = rng
        .shuffle(L.pool)
        .slice(0, L.count)
        .sort((x, y) => x - y);
    while (!pairwiseCoprime(ms) || ms.reduce((x, y) => x * y, 1) > L.maxM);
    let as: number[] = [];
    do as = ms.map((m) => rng.int(0, m - 1));
    while (new Set(as).size === 1);
    // Optionally disguise congruences as k·x ≡ b.
    const disguised = new Set<number>(
      rng
        .shuffle(ms.map((_, i) => i))
        .slice(0, L.disguises === 1 && rng.chance(0.4) ? 0 : L.disguises),
    );
    const ks = ms.map((m, i) => {
      if (!disguised.has(i)) return 1;
      if (m === 3 || m === 4) return m - 1;
      let k = 0;
      do k = rng.int(2, m - 1);
      while (gcd(k, m) !== 1);
      return k;
    });
    const shown = ms.map((m, i) =>
      disguised.has(i)
        ? `${ks[i]}x &\\equiv_{${m}} ${mod(ks[i] * as[i], m)}`
        : `x &\\equiv_{${m}} ${as[i]}`,
    );
    const M = ms.reduce((x, y) => x * y, 1);
    const Mi = ms.map((m) => M / m);
    const Ni = ms.map((m, i) => modInverse(Mi[i], m) as number);
    const x = mod(
      as.reduce((acc, a, i) => acc + a * Mi[i] * Ni[i], 0),
      M,
    );
    const sum = as.map((a, i) => `${a} \\cdot ${Mi[i]} \\cdot ${Ni[i]}`).join(' + ');
    const rawSum = as.reduce((acc, a, i) => acc + a * Mi[i] * Ni[i], 0);

    // (b) non-coprime pair
    const pairs: [number, number][] =
      level === 'hard'
        ? [
            [12, 18],
            [14, 21],
            [20, 30],
            [24, 36],
            [15, 25],
            [18, 30],
          ]
        : [
            [6, 15],
            [10, 4],
            [12, 18],
            [9, 15],
            [14, 21],
            [8, 12],
          ];
    const [p1, p2] = rng.pick(pairs);
    const g = gcd(p1, p2);
    let b1 = 0;
    let b2 = 0;
    do {
      b1 = rng.int(0, p1 - 1);
      b2 = rng.chance(0.6) ? mod(b1 + g * rng.int(0, p2), p2) : mod(b1 + rng.int(1, g - 1), p2);
    } while (b1 === b2);
    const merged = solveCrt([b1, b2], [p1, p2]);
    const t0 = merged.solvable
      ? mod((mod(b2 - b1, p2) / g) * (modInverse(p1 / g, p2 / g) ?? 0), p2 / g)
      : 0;

    // Inverses modulo m ≥ 11 come with a Bézout identity, as in the exam.
    const hints = [
      ...[...disguised].filter((i) => ms[i] >= 11).map((i) => bezout(ks[i], ms[i]).tex),
      ...ms
        .map((m, i) => ({ m, r: mod(Mi[i], m) }))
        .filter(({ m, r }) => m >= 11 && r !== 1)
        .map(({ m, r }) => bezout(r, m).tex),
    ];
    const preSteps: Block[] = [...disguised]
      .sort()
      .map((i) => text(undisguise(ks[i], mod(ks[i] * as[i], ms[i]), ms[i], as[i])));

    const parts: TaskPart[] = [
      {
        label: 'a',
        prompt: [
          text('Find all integers $x$ that satisfy the system'),
          math(`\\begin{aligned} ${shown.join(' \\\\ ')} \\end{aligned}`),
          ...(hints.length ? [text(`You may use: ${hints.map((h) => `$${h}$`).join(', ')}.`)] : []),
        ],
        solution: [
          ...preSteps,
          text(
            `The moduli $${ms.join(', ')}$ are pairwise relatively prime, so by Theorem 4.19 there is exactly one solution modulo $M = ${ms.join(' \\cdot ')} = ${M}$. With $M_i = M/m_i$ and $N_i \\equiv_{m_i} M_i^{-1}$:`,
          ),
          table(
            ['$m_i$', '$a_i$', '$M_i$', '$R_{m_i}(M_i)$', '$N_i$'],
            ms.map((m, i) => [m, as[i], Mi[i], mod(Mi[i], m), Ni[i]].map((v) => `$${v}$`)),
          ),
          text(
            `Each $N_i$ is the inverse of $R_{m_i}(M_i)$ modulo $m_i$: for small moduli try the candidates${hints.length ? ', otherwise read it off the given identities' : ''}. Then`,
          ),
          math(`x \\equiv_{${M}} ${sum} = ${rawSum} \\equiv_{${M}} ${x}`),
          text(
            `All solutions: $x = ${x} + k \\cdot ${M}$ for $k \\in \\mathbb{Z}$. Check: ${ms.map((m, i) => `$R_{${m}}(${x}) = ${as[i]}$`).join(', ')}.`,
          ),
        ],
      },
      {
        label: 'b',
        prompt: [
          text('Does the following system have a solution? If so, give all solutions.'),
          math(
            `\\begin{aligned} x &\\equiv_{${p1}} ${b1} \\\\ x &\\equiv_{${p2}} ${b2} \\end{aligned}`,
          ),
        ],
        solution: merged.solvable
          ? [
              text(
                `The moduli are not relatively prime: $\\gcd(${p1}, ${p2}) = ${g}$. A solution needs $${b1} \\equiv_{${g}} ${b2}$, which holds. Then the solution is unique modulo $\\operatorname{lcm}(${p1}, ${p2}) = ${merged.modulus}$.`,
              ),
              text(
                `From the first congruence, $x = ${b1} + ${p1}t$. Insert into the second: $${p1}t \\equiv_{${p2}} ${mod(b2 - b1, p2)}$. Divide by $${g}$:`,
              ),
              math(
                `${p1 / g}t \\equiv_{${p2 / g}} ${mod(b2 - b1, p2) / g} \;\\Rightarrow\; t \\equiv_{${p2 / g}} ${t0}`,
              ),
              text(`So $x = ${b1} + ${p1} \\cdot ${t0} = ${b1 + p1 * t0}$, and`),
              math(`x \\equiv_{${merged.modulus}} ${merged.x}`),
            ]
          : [
              text(
                `$\\gcd(${p1}, ${p2}) = ${g}$. Every solution would satisfy $x \\equiv_{${g}} ${mod(b1, g)}$ (from the first) and $x \\equiv_{${g}} ${mod(b2, g)}$ (from the second), but $${mod(b1, g)} \\neq ${mod(b2, g)}$. So there is no solution.`,
              ),
            ],
      },
    ];
    return {
      generator: 'crt-system',
      seed,
      intro: [],
      parts: L.partB ? parts : parts.slice(0, 1),
    };
  },
};

// ───────────────────────────── RSA & Diffie–Hellman ─────────────────────────────

export const rsaTask: TaskGenerator = {
  id: 'rsa-dh',
  title: 'RSA and Diffie–Hellman',
  chapter: 5,
  taskTypes: ['rsa-dh', 'modular-powers', 'modular-inverse'],
  blurb:
    'Set up an RSA key, encrypt and decrypt (with CRT), and run a Diffie–Hellman key agreement.',
  generate: (rng, seed, level) => {
    const L = byLevel(level, {
      'very-easy': { primes: [5, 7, 11, 13], dh: [11, 23], parts: 2 },
      easy: { primes: [7, 11, 13, 17, 19, 23], dh: [11, 47], parts: 3 },
      medium: { primes: [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53], dh: [23, 107], parts: 4 },
      hard: { primes: [41, 43, 47, 53, 59, 61, 67, 71, 73, 79], dh: [101, 199], parts: 4 },
    });
    let p = 0;
    let q = 0;
    let e = 0;
    let f = 0;
    for (;;) {
      p = rng.pick(L.primes);
      q = rng.pick(L.primes);
      if (p >= q) continue;
      f = (p - 1) * (q - 1);
      const es = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31].filter((x) => gcd(x, f) === 1 && x < f);
      if (es.length === 0) continue;
      e = rng.pick(es);
      // Exclude silly keys: d = e, or e ≡ 1 (mod lcm(p-1, q-1)), where every message is a fixed point.
      const lambda = ((p - 1) * (q - 1)) / gcd(p - 1, q - 1);
      if (modInverse(e, f) !== e && e % lambda !== 1) break;
    }
    const n = p * q;
    const d = modInverse(e, f) as number;
    // Messages whose ciphertext differs from the plaintext (no fixed points).
    let msg = 0;
    do msg = rng.int(2, n - 2);
    while (modPow(msg, e, n) === msg || gcd(msg, n) !== 1);
    const c = modPow(msg, e, n);
    let c2 = 0;
    do c2 = rng.int(2, n - 2);
    while (
      gcd(c2, n) !== 1 ||
      c2 === c ||
      modPow(c2, d, n) === c2 ||
      [1, p - 1].includes(mod(c2, p)) ||
      [1, q - 1].includes(mod(c2, q))
    );
    const m2 = modPow(c2, d, n);
    const dp = d % (p - 1);
    const dq = d % (q - 1);
    const mp = modPow(c2, dp, p);
    const mq = modPow(c2, dq, q);
    const pInv = modInverse(p, q) as number;
    const t = mod((mq - mp) * pInv, q);

    // DH
    let P = 0;
    do P = rng.int(L.dh[0], L.dh[1]);
    while (!isPrime(P));
    const gens = Array.from({ length: P - 2 }, (_, i) => i + 2).filter(
      (g) => multiplicativeOrder(g, P) === P - 1,
    );
    const g = rng.pick(gens.slice(0, 6));
    const xa = rng.int(5, P - 2);
    const xb = rng.int(5, P - 2);
    const ya = modPow(g, xa, P);
    const yb = modPow(g, xb, P);
    const k = modPow(yb, xa, P);

    const parts: TaskPart[] = [
      {
        label: 'a',
        prompt: [
          text(
            `Compute $n$, $f = (p-1)(q-1)$ and the secret exponent $d$. You may use $${bezout(e, f).tex}$.`,
          ),
        ],
        solution: [
          math(`n = ${p} \\cdot ${q} = ${n}, \\qquad f = ${p - 1} \\cdot ${q - 1} = ${f}`),
          text(`$d \\equiv_f e^{-1}$, which we read off the given identity (it uses $f = ${f}$).`),
          ...readOffInverse(e, f),
          text(
            `So $d = ${d}$. Check: $${e} \\cdot ${d} = ${e * d} = ${Math.floor((e * d) / f)} \\cdot ${f} + 1$.`,
          ),
        ],
      },
      {
        label: 'b',
        prompt: [
          text(`Bob encrypts the message $m = ${msg}$. Compute the ciphertext $c = R_n(m^e)$.`),
        ],
        solution: [...squareAndMultiply(msg, e, n), text(`So $c = ${c}$.`)],
      },
      {
        label: 'c',
        prompt: [
          text(
            `Alice receives the ciphertext $c' = ${c2}$. Decrypt it, using the Chinese remainder theorem to simplify the computation. You may use $${bezout(p, q).tex}$.`,
          ),
        ],
        solution: [
          text(
            `Compute $m' = R_n(c'^d)$ modulo $p$ and modulo $q$ separately. By Fermat (Corollary 5.14), exponents reduce modulo $p-1$ and $q-1$: $d = ${d}$, so $d \\equiv_{${p - 1}} ${dp}$ and $d \\equiv_{${q - 1}} ${dq}$.`,
          ),
          text(`Modulo $p = ${p}$: $c' \\equiv_{${p}} ${mod(c2, p)}$, and`),
          ...squareAndMultiply(mod(c2, p), dp, p),
          text(`Modulo $q = ${q}$: $c' \\equiv_{${q}} ${mod(c2, q)}$, and`),
          ...squareAndMultiply(mod(c2, q), dq, q),
          text(
            `Now combine $m' \\equiv_{${p}} ${mp}$ and $m' \\equiv_{${q}} ${mq}$ (Theorem 4.19). Write $m' = ${mp} + ${p}t$; then $${p}t \\equiv_{${q}} ${mod(mq - mp, q)}$. From the given identity, $${p}^{-1} \\equiv_{${q}} ${pInv}$:`,
          ),
          math(
            `t \\equiv_{${q}} ${mod(mq - mp, q)} \\cdot ${pInv} \\equiv_{${q}} ${t} \;\\Rightarrow\; m' = ${mp} + ${p} \\cdot ${t} = ${m2}`,
          ),
          text(`Check: $R_{${n}}(${m2}^{${e}}) = ${modPow(m2, e, n)} = c'$.`),
        ],
      },
      {
        label: 'd',
        prompt: [
          text(
            `Independently, Alice and Bob run Diffie–Hellman with the public prime $p = ${P}$ and generator $g = ${g}$. Alice picks $x_A = ${xa}$, Bob picks $x_B = ${xb}$. Compute $y_A$, $y_B$ and the common key $k_{AB}$.`,
          ),
        ],
        solution: [
          math(
            `y_A = R_{${P}}(${g}^{${xa}}) = ${ya}, \\qquad y_B = R_{${P}}(${g}^{${xb}}) = ${yb}`,
          ),
          math(
            `k_{AB} = R_{${P}}(y_B^{\\,x_A}) = R_{${P}}(${yb}^{${xa}}) = ${k} = R_{${P}}(y_A^{\\,x_B})`,
          ),
          text('Each power by square-and-multiply. For example $y_B^{x_A}$:'),
          ...squareAndMultiply(yb, xa, P),
        ],
      },
    ];
    return {
      generator: 'rsa-dh',
      seed,
      intro: [
        text(
          `Alice chooses the RSA primes $p = ${p}$ and $q = ${q}$ and the public exponent $e = ${e}$.`,
        ),
      ],
      parts: parts.slice(0, L.parts),
    };
  },
};
