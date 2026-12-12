/**
 * Generated logic tasks (Chapter 6): resolution proofs, derivations in a given
 * calculus, prenex form, and normal forms.
 */
import type { Rng } from '../core';
import * as P from '../logic/prop';
import type { Clause, Formula } from '../logic/prop';
import {
  freeSymbolsText,
  freeVariables,
  predicateTex,
  type PFormula,
  type Term,
} from '../logic/pred';
import {
  byLevel,
  chain,
  math,
  table,
  text,
  type Block,
  type ChainLine,
  type Level,
  type TaskGenerator,
  type TaskPart,
} from './model';

// ───────────────────────────── helpers ─────────────────────────────

const atom = (name: string): Formula => ({ kind: 'atom', name });
const neg = (f: Formula): Formula => (f.kind === 'not' ? f.f : { kind: 'not', f });
const bin = (kind: 'and' | 'or' | 'imp' | 'iff', l: Formula, r: Formula): Formula => ({
  kind,
  l,
  r,
});
const tex = (f: Formula) => P.toTex(f);
const conj = (fs: readonly Formula[]) => fs.reduce((a, b) => bin('and', a, b));

function size(f: Formula): number {
  if (f.kind === 'atom' || f.kind === 'const') return 1;
  if (f.kind === 'not') return 1 + size(f.f);
  return 1 + size(f.l) + size(f.r);
}

const litAtom = (f: Formula): string | undefined =>
  f.kind === 'atom' ? f.name : f.kind === 'not' && f.f.kind === 'atom' ? f.f.name : undefined;

/** A binary node with identical sides, or with two literals of the same atom (A ∧ A, C → ¬C). */
function hasTrivialBinary(f: Formula): boolean {
  if (f.kind === 'atom' || f.kind === 'const') return false;
  if (f.kind === 'not') return hasTrivialBinary(f.f);
  const a = litAtom(f.l);
  if (tex(f.l) === tex(f.r) || (a !== undefined && a === litAtom(f.r))) return true;
  if (f.kind === 'and' || f.kind === 'or') {
    const flat = (g: Formula): string[] =>
      g.kind === f.kind ? [...flat(g.l), ...flat(g.r)] : [tex(g)];
    const members = flat(f);
    if (new Set(members).size < members.length) return true;
  }
  return hasTrivialBinary(f.l) || hasTrivialBinary(f.r);
}

function randomFormula(rng: Rng, atoms: readonly string[], depth: number): Formula {
  for (let i = 0; i < 20; i++) {
    const f = randomFormulaRaw(rng, atoms, depth);
    if (!hasTrivialBinary(f)) return f;
  }
  return randomFormulaRaw(rng, atoms, depth);
}

function randomFormulaRaw(rng: Rng, atoms: readonly string[], depth: number): Formula {
  if (depth === 0 || (depth === 1 && rng.chance(0.2))) {
    const a = atom(rng.pick(atoms));
    return rng.chance(0.3) ? neg(a) : a;
  }
  const op = rng.pick(['imp', 'imp', 'or', 'or', 'and', 'iff', 'not'] as const);
  if (op === 'not') {
    const inner = bin(
      rng.pick(['and', 'or', 'imp'] as const),
      randomFormulaRaw(rng, atoms, depth - 1),
      randomFormulaRaw(rng, atoms, depth - 1),
    );
    return neg(inner);
  }
  return bin(op, randomFormulaRaw(rng, atoms, depth - 1), randomFormulaRaw(rng, atoms, depth - 1));
}

function dedupeClauses(cs: readonly Clause[]): Clause[] {
  const seen = new Set<string>();
  return cs.filter((c) => {
    const k = P.clauseKey(c);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const setTex = (fs: readonly Formula[]) => `\\{${fs.map(tex).join(',\\ ')}\\}`;

/**
 * Fully parenthesised TeX (outermost parentheses dropped). Derivation rules
 * act on the exact syntax, so ∨ and ∧ chains must not hide their grouping.
 */
function texP(f: Formula, top = true): string {
  const op = { and: '\\wedge', or: '\\vee', imp: '\\rightarrow', iff: '\\leftrightarrow' };
  switch (f.kind) {
    case 'atom':
      return f.name;
    case 'const':
      return f.value ? '\\top' : '\\bot';
    case 'not':
      return `\\neg ${texP(f.f, false)}`;
    default: {
      const s = `${texP(f.l, false)} ${op[f.kind]} ${texP(f.r, false)}`;
      return top ? s : `(${s})`;
    }
  }
}

/** `name = {…}`, broken into lines of `perLine` formulas when long (phones!). */
function setDisplay(name: string, items: readonly string[], perLine = 2): string {
  if (items.length <= 3) return `${name} = \\{${items.join(',\\ ')}\\}`;
  const lines: string[] = [];
  for (let i = 0; i < items.length; i += perLine)
    lines.push(items.slice(i, i + perLine).join(',\\ '));
  return `\\begin{aligned} ${name} = \\{\\, & ${lines.join(', \\\\ & ')} \\,\\} \\end{aligned}`;
}

function cnfChain(f: Formula): { block: Block; clauses: Clause[] } {
  const steps = P.cnfSteps(f);
  const lines: ChainLine[] = steps.map((s, i) => ({
    tex: tex(s.formula),
    why: i === 0 ? undefined : s.why,
  }));
  return { block: chain(lines), clauses: P.clauseSetOf(f) };
}

// ───────────────────────────── resolution ─────────────────────────────

/**
 * Resolution tasks are built clause-first: a minimally unsatisfiable clause
 * set (every clause is needed) of the level's size, presented as one CNF
 * formula, a set of formulas, or a consequence. Rewrites (→, ¬(… ∧ …)) are
 * light, so the conversion to clause form stays a quick preliminary — the
 * point of the task is the derivation of ∅.
 *
 * Levels: Easy (very-easy) 2–3 atoms, 3–4 short clauses, 2–3 steps, no
 * rewrites; Exam level (medium) 3 atoms, 5–6 clauses of which ≥ 2 have three
 * literals, 3–5 steps, at most one rewrite (like the exam's
 * "(A ∨ B ∨ ¬C) ∧ C ∧ (¬A ∨ ¬C ∨ B) ∧ ¬B ∧ (A ∨ ¬B)"); Impossible (hard)
 * 4 atoms, 7–9 clauses, 6–10 steps, a few rewrites.
 */
const RESOLUTION_LEVELS = {
  'very-easy': { atoms: [2, 3], clauses: [3, 4], width: 2, wide: 0, steps: [2, 3], rewrites: 0 },
  medium: { atoms: [3, 3], clauses: [5, 6], width: 3, wide: 2, steps: [3, 5], rewrites: 1 },
  hard: { atoms: [4, 4], clauses: [7, 9], width: 3, wide: 3, steps: [6, 10], rewrites: 3 },
} as const;

const ATOMS = ['A', 'B', 'C', 'D'];

/** Brute-force satisfiability of a clause set (≤ 4 atoms: ≤ 16 rows). */
function clausesSatisfiable(clauses: readonly Clause[], atoms: readonly string[]): boolean {
  for (let mask = 0; mask < 1 << atoms.length; mask++) {
    const value = (l: string) => {
      const i = atoms.indexOf(l.replace('¬', ''));
      const v = ((mask >> i) & 1) === 1;
      return l.startsWith('¬') ? !v : v;
    };
    if (clauses.every((c) => c.some(value))) return true;
  }
  return false;
}

interface ResolutionInstance {
  readonly atoms: readonly string[];
  /** The clause set, in presentation order. */
  readonly clauses: readonly Clause[];
}

/**
 * A minimally unsatisfiable clause set built by splitting: start from {X}, {¬X}
 * and repeatedly replace a clause K by K ∪ {Y} and K ∪ {¬Y} for an atom Y not
 * in K. Every split keeps the set minimally unsatisfiable (and needs one more
 * resolution step), so large instances need no search.
 */
function splitInstance(rng: Rng, atoms: readonly string[], n: number, width: number): Clause[] {
  const x = rng.pick(atoms);
  let clauses: Clause[] = [[x], [`¬${x}`]];
  for (let guard = 0; clauses.length < n && guard < 200; guard++) {
    const i = rng.int(0, clauses.length - 1);
    const k = clauses[i];
    const free = atoms.filter((a) => !k.some((l) => l.replace('¬', '') === a));
    if (k.length >= width || free.length === 0) continue;
    const y = rng.pick(free);
    clauses = [
      ...clauses.slice(0, i),
      P.clause([...k, y]),
      P.clause([...k, `¬${y}`]),
      ...clauses.slice(i + 1),
    ];
  }
  return rng.shuffle(clauses);
}

function resolutionInstance(rng: Rng, level: Level): ResolutionInstance {
  const C = RESOLUTION_LEVELS[level];
  if (level === 'hard') {
    for (let attempt = 0; attempt < 400; attempt++) {
      const atoms = ATOMS.slice(0, C.atoms[1]);
      const clauses = splitInstance(rng, atoms, rng.int(C.clauses[0], C.clauses[1]), C.width);
      if (new Set(clauses.flat().map((l) => l.replace('¬', ''))).size !== atoms.length) continue;
      if (clauses.filter((c) => c.length === 3).length < C.wide) continue;
      const proof = P.refute(clauses);
      if (!proof || proof.steps.length < C.steps[0] || proof.steps.length > C.steps[1]) continue;
      return { atoms, clauses };
    }
  }
  for (let attempt = 0; attempt < 60000; attempt++) {
    const atoms = ATOMS.slice(0, rng.int(C.atoms[0], C.atoms[1]));
    const n = rng.int(C.clauses[0], C.clauses[1]);
    const keys = new Set<string>();
    const clauses: Clause[] = [];
    for (let i = 0; i < n * 3 && clauses.length < n; i++) {
      const width = rng.int(1, Math.min(C.width, atoms.length));
      const c = P.clause(
        rng
          .shuffle(atoms)
          .slice(0, width)
          .map((a) => (rng.chance(0.5) ? `¬${a}` : a)),
      );
      if (keys.has(P.clauseKey(c))) continue;
      keys.add(P.clauseKey(c));
      clauses.push(c);
    }
    if (clauses.length !== n) continue;
    if (clauses.filter((c) => c.length === 3).length < C.wide) continue;
    if (clauses.filter((c) => c.length === 1).length > Math.ceil(n / 2)) continue;
    if (new Set(clauses.flat().map((l) => l.replace('¬', ''))).size !== atoms.length) continue;
    // No clause subsumes another (they would be pointless).
    if (clauses.some((c, i) => clauses.some((d, j) => i !== j && c.every((l) => d.includes(l)))))
      continue;
    // Minimally unsatisfiable: unsatisfiable, and every clause is needed.
    if (clausesSatisfiable(clauses, atoms)) continue;
    if (
      clauses.some(
        (_, i) =>
          !clausesSatisfiable(
            clauses.filter((_, j) => j !== i),
            atoms,
          ),
      )
    )
      continue;
    const proof = P.refute(clauses);
    if (!proof || proof.steps.length < C.steps[0] || proof.steps.length > C.steps[1]) continue;
    return { atoms, clauses };
  }
  // Deterministic fallback (practically unreachable): the exam's own shape.
  return {
    atoms: ['A', 'B', 'C'],
    clauses: [['A', 'B', '¬C'], ['C'], ['¬A', 'B', '¬C'], ['¬B'], ['A', '¬B']].map(P.clause),
  };
}

const litF = (l: string): Formula => (l.startsWith('¬') ? neg(atom(l.slice(1))) : atom(l));
const disj = (fs: readonly Formula[]) => fs.reduce((x, y) => bin('or', x, y));

/** A clause as a disjunction, literals in a random order. */
function clauseFormula(rng: Rng, c: Clause): Formula {
  return disj(rng.shuffle(c).map(litF));
}

/**
 * The same clause written with one light rewrite, if it has ≥ 2 literals:
 * ¬A ∨ R as A → R, ¬A ∨ ¬B as ¬(A ∧ B), or ¬A ∨ ¬B ∨ R as (A ∧ B) → R.
 */
function rewrittenClause(rng: Rng, c: Clause): Formula | undefined {
  if (c.length < 2) return undefined;
  const lits = rng.shuffle(c);
  const negs = lits.filter((l) => l.startsWith('¬'));
  const pos = lits.filter((l) => !l.startsWith('¬'));
  if (c.length === 2 && negs.length === 2 && rng.chance(0.5))
    return neg(bin('and', atom(negs[0].slice(1)), atom(negs[1].slice(1))));
  if (negs.length >= 2 && pos.length >= 1 && rng.chance(0.4))
    return bin(
      'imp',
      bin('and', atom(negs[0].slice(1)), atom(negs[1].slice(1))),
      disj(lits.filter((l) => l !== negs[0] && l !== negs[1]).map(litF)),
    );
  const ante = negs[0] ?? lits[0];
  const rest = lits.filter((l) => l !== ante);
  return bin('imp', negs.length > 0 ? atom(ante.slice(1)) : neg(atom(ante)), disj(rest.map(litF)));
}

/** Groups clauses into formulas (conjunctions of 1–2 clauses), with up to `rewrites` rewrites. */
function groupFormulas(rng: Rng, clauses: readonly Clause[], rewrites: number): Formula[] {
  let left = rewrites;
  const shown = clauses.map((c) => {
    if (left > 0 && c.length >= 2 && rng.chance(0.6)) {
      const r = rewrittenClause(rng, c);
      if (r) {
        left--;
        return r;
      }
    }
    return clauseFormula(rng, c);
  });
  const out: Formula[] = [];
  for (let i = 0; i < shown.length;) {
    const take = i + 1 < shown.length && rng.chance(0.45) ? 2 : 1;
    out.push(conj(shown.slice(i, i + take)));
    i += take;
  }
  return out;
}

/**
 * A clause as the formula an exam would write: a two-literal clause with a
 * negative literal as an implication (¬A ∨ B as A → B), else a disjunction.
 */
function implicationForm(rng: Rng, c: Clause): Formula {
  const negs = c.filter((l) => l.startsWith('¬'));
  if (c.length === 2 && negs.length >= 1) {
    const ante = rng.pick(negs);
    const rest = c.filter((l) => l !== ante);
    return bin('imp', atom(ante.slice(1)), litF(rest[0]));
  }
  return clauseFormula(rng, c);
}

type ResolutionVariant = 'formula' | 'set' | 'consequence' | 'statement' | 'tautology';

export const resolutionTask: TaskGenerator = {
  id: 'resolution-proof',
  title: 'Resolution proof',
  chapter: 6,
  levelText: {
    'very-easy': { label: 'Easy', hint: 'Few short clauses, already in clause form.' },
    medium: {
      label: 'Exam level',
      hint: 'Like the exam: three atoms, five or six clauses, at most one small rewrite.',
    },
    hard: {
      label: 'Impossible',
      hint: 'Four atoms, long refutations; the conversion to clauses stays quick.',
    },
  },
  taskTypes: ['resolution', 'normal-forms'],
  blurb:
    'Derive $\\emptyset$ to prove that a formula is unsatisfiable, a consequence, or a tautology.',
  generate: (rng, seed, level) => {
    const L = RESOLUTION_LEVELS[level];
    const inst = resolutionInstance(rng, level);
    const variant: ResolutionVariant = rng.pick(
      level === 'very-easy'
        ? (['formula', 'formula', 'set', 'consequence', 'statement'] as const)
        : level === 'medium'
          ? (['formula', 'formula', 'set', 'consequence', 'statement', 'statement'] as const)
          : (['formula', 'set', 'consequence', 'statement', 'tautology'] as const),
    );

    // The consequence variants take one clause as the negated goal. A
    // statement "… ⊨ G" prefers an all-negative clause, so that G reads
    // like A ∧ B ∧ C; the others take a short clause.
    const allNeg = (c: Clause) => c.every((l) => l.startsWith('¬'));
    const goalIdx =
      variant === 'statement'
        ? ([
            inst.clauses.findIndex((c) => c.length >= 2 && allNeg(c)),
            inst.clauses.findIndex((c) => allNeg(c)),
            inst.clauses.findIndex((c) => c.length <= 2),
          ].find((i) => i >= 0) ?? -1)
        : inst.clauses.findIndex((c) => c.length <= 2);
    const usesGoal =
      (variant === 'consequence' || variant === 'tautology' || variant === 'statement') &&
      goalIdx >= 0;
    const kind: ResolutionVariant =
      usesGoal || variant === 'formula' || variant === 'set' ? variant : 'formula';
    const premiseClauses = usesGoal ? inst.clauses.filter((_, i) => i !== goalIdx) : inst.clauses;
    // ¬G is the goal clause: G = ¬l for a unit {l}, G = ¬l₁ ∧ ¬l₂ for {l₁, l₂}.
    const goal = usesGoal
      ? conj(inst.clauses[goalIdx].map((l) => litF(P.negateLiteral(l))))
      : undefined;

    let intro: Block[];
    let goalText: string;
    let reduction: string;
    let toConvert: { label: string; f: Formula }[];
    if (kind === 'formula') {
      const f = conj(
        premiseClauses.map((c, i) =>
          i === 0 && L.rewrites > 0 && rng.chance(0.3)
            ? (rewrittenClause(rng, c) ?? clauseFormula(rng, c))
            : clauseFormula(rng, c),
        ),
      );
      intro = [text('Consider the formula'), math(`F = ${tex(f)}`)];
      goalText = 'Use the resolution calculus to prove that $F$ is not satisfiable.';
      reduction =
        'By Theorem 6.6, $F$ is unsatisfiable iff $\\mathcal{K}(F) \\vdash_{\\mathrm{Res}} \\emptyset$. So we first need the clause set of $F$.';
      toConvert = [{ label: 'F', f }];
    } else if (kind === 'set') {
      const fs = groupFormulas(rng, premiseClauses, L.rewrites);
      intro = [text('Consider the set of formulas'), math(setDisplay('M', fs.map(tex)))];
      goalText = 'Use the resolution calculus to show that $M$ is unsatisfiable.';
      reduction =
        'By Theorem 6.6, $M$ is unsatisfiable iff $\\mathcal{K}(M) \\vdash_{\\mathrm{Res}} \\emptyset$. First bring each formula into CNF.';
      toConvert = fs.map((f, i) => ({ label: `F_{${i + 1}}`, f }));
    } else if (kind === 'statement') {
      const premises = premiseClauses.map((c) => implicationForm(rng, c));
      const g = goal as Formula;
      const names = premises.map((_, i) => `F_{${i + 1}}`);
      intro = [
        text('Use the resolution calculus to prove the following statement.'),
        math(`${tex(conj(premises))} \\models ${tex(g)}`),
      ];
      goalText = '';
      reduction = `Write $${names[0]}, \\dots, ${names[names.length - 1]}$ for the conjuncts on the left and $G = ${tex(g)}$. The left side is true exactly when all $F_i$ are, so by Lemma 6.3 the statement holds iff $\\{${names.join(', ')}, \\neg G\\}$ is unsatisfiable, and by Theorem 6.6 that is the case iff $\\emptyset$ can be derived from its clause set. So we bring every $F_i$ and $\\neg G$ into CNF.`;
      toConvert = [
        ...premises.map((f, i) => ({ label: names[i], f })),
        { label: '\neg G', f: neg(g) },
      ];
    } else {
      const premises = groupFormulas(rng, premiseClauses, L.rewrites);
      const names = premises.map((_, i) => `F_{${i + 1}}`);
      const g = goal as Formula;
      if (kind === 'consequence') {
        intro = [
          text('Consider the following formulas:'),
          math(
            `\\begin{aligned} ${[...premises.map((p, i) => `${names[i]} &= ${tex(p)}`), `G &= ${tex(g)}`].join(' \\\\ ')} \\end{aligned}`,
          ),
        ];
        goalText = `Use the resolution calculus to show that $\\{${names.join(', ')}\\} \\models G$.`;
        reduction = `By Lemma 6.3, $\\{${names.join(', ')}\\} \\models G$ holds iff $\\{${names.join(', ')}, \\neg G\\}$ is unsatisfiable, and by Theorem 6.6 that is the case iff $\\emptyset$ can be derived from its clause set. So we bring $${names.join('$, $')}$ and $\\neg G$ into CNF.`;
        toConvert = [
          ...premises.map((f, i) => ({ label: names[i], f })),
          { label: '\\neg G', f: neg(g) },
        ];
      } else {
        const big = bin('imp', conj(premises), g);
        intro = [text('Consider the formula'), math(`F = ${tex(big)}`)];
        goalText = 'Use the resolution calculus to show that $F$ is a tautology.';
        reduction = `By Lemma 6.2, $F$ is a tautology iff $\\neg F$ is unsatisfiable. Since $\\neg(H \\rightarrow G) \\equiv H \\wedge \\neg G$, we have $\\neg F \\equiv ${tex(conj([...premises, neg(g)]))}$, so $\\mathcal{K}(\\neg F)$ is the union of the clause sets of the conjuncts. By Theorem 6.6 it suffices to derive $\\emptyset$ from it.`;
        toConvert = [
          ...premises.map((f, i) => ({ label: `\\text{conjunct } ${i + 1}`, f })),
          { label: `\\text{conjunct } ${premises.length + 1}`, f: neg(g) },
        ];
      }
    }

    const conversions: Block[] = [];
    const all: Clause[] = [];
    for (const { label, f } of toConvert) {
      const clauses = P.clauseSetOf(f);
      all.push(...clauses);
      const steps = P.cnfSteps(f);
      const name = label.startsWith('\\text') ? '\\cdot' : label;
      if (steps.length <= 1) {
        conversions.push(
          text(
            `$${label}$ is already in CNF: $\\mathcal{K}(${name}) = \\{${clauses.map(P.clauseTex).join(', ')}\\}$`,
          ),
        );
      } else {
        const { block } = cnfChain(f);
        conversions.push(text(`$${label}$:`), block);
        conversions.push(
          text(`$\\mathcal{K}(${name}) = \\{${clauses.map(P.clauseTex).join(', ')}\\}$`),
        );
      }
    }
    const clauseSet = dedupeClauses(all);
    const proof = P.refute(clauseSet) as NonNullable<ReturnType<typeof P.refute>>;

    const n = clauseSet.length;
    const label = new Map<number, string>();
    clauseSet.forEach((_, i) => label.set(i, `K_{${i + 1}}`));
    proof.steps.forEach((s, i) => label.set(s.result, `K_{${n + i + 1}}`));
    const clauseRows = clauseSet.map((c, i) => [`$K_{${i + 1}}$`, `$${P.clauseTex(c)}$`]);
    const stepRows = proof.steps.map((s) => [
      `$${label.get(s.result)}$`,
      `$${P.clauseTex(proof.clauses[s.result])}$`,
      `resolvent of $${label.get(s.from[0])}$ and $${label.get(s.from[1])}$`,
    ]);

    const conclusion =
      kind === 'consequence' || kind === 'statement'
        ? 'We derived $\\emptyset$, so the clause set is unsatisfiable (Theorem 6.6, soundness by Lemma 6.5) and therefore the consequence holds.'
        : kind === 'tautology'
          ? 'We derived $\\emptyset$, so $\\neg F$ is unsatisfiable and $F$ is a tautology.'
          : kind === 'set'
            ? 'We derived $\\emptyset$, so $M$ is unsatisfiable (Theorem 6.6).'
            : 'We derived $\\emptyset$, so $F$ is unsatisfiable (Theorem 6.6).';

    return {
      generator: 'resolution-proof',
      seed,
      intro: goalText ? [...intro, text(goalText)] : intro,
      parts: [
        {
          label: 'a',
          prompt: [text('Determine the clause set you need, and number its clauses.')],
          solution: [
            text(reduction),
            ...conversions,
            text(toConvert.length > 1 ? 'Together (duplicates removed):' : 'Numbered:'),
            table(['', 'Clause'], clauseRows),
          ],
        },
        {
          label: 'b',
          prompt: [
            text(
              'Give a resolution derivation of $\\emptyset$. For every step, name the two parent clauses.',
            ),
          ],
          solution: [
            table(['', 'Clause', 'Obtained as'], stepRows),
            text(conclusion),
            text(
              'Other derivations are equally valid. Check that every step removes exactly one complementary pair.',
            ),
          ],
        },
      ],
    };
  },
};

// ───────────────────────────── calculus derivations ─────────────────────────────

interface Rule {
  readonly premises: readonly Formula[];
  readonly conclusion: Formula;
}

const parse = (s: string): Formula => {
  const r = P.parseFormula(s);
  if (!r.ok) throw new Error(`bad pattern ${s}`);
  return r.formula;
};
const rule = (premises: readonly string[], conclusion: string): Rule => ({
  premises: premises.map(parse),
  conclusion: parse(conclusion),
});

/** Correct rules usable in a calculus (several are from §6.4.4). */
const DERIVATION_RULES: readonly Rule[] = [
  rule(['F & G'], 'F'),
  rule(['F & G'], 'G & F'),
  rule(['F', 'G'], 'F & G'),
  rule(['F', 'F -> G'], 'G'),
  rule(['F'], 'F | G'),
  rule(['~~F'], 'F'),
  rule(['~(F | G)'], '~F & ~G'),
  rule(['F | G', '~G'], 'F'),
  rule(['F -> G', 'G -> H'], 'F -> H'),
  rule(['F -> G'], '~G -> ~F'),
  rule(['F -> G', '~G'], '~F'),
  rule(['F | G', 'F -> H', 'G -> H'], 'H'),
];

/** Candidate rules for the correctness question: [rule, correct?]. */
const RULE_CANDIDATES: readonly Rule[] = [
  rule(['F | G'], 'F'),
  rule(['F -> G', 'G'], 'F'),
  rule(['F -> G'], 'G -> F'),
  rule(['~(F & G)'], '~F & ~G'),
  rule(['F -> G', '~F'], '~G'),
  rule(['F | G', 'F'], '~G'),
  rule(['F -> (G | H)'], 'F -> G'),
  rule(['F -> G', '~F -> G'], 'G'),
  rule(['F'], 'G -> F'),
  rule(['~F -> F'], 'F'),
  rule(['F | G', '~F | H'], 'G | H'),
  rule(['(F & G) -> H'], 'F -> (G -> H)'),
  rule(['F -> (G -> H)'], '(F -> G) -> H'),
  rule(['~(F -> G)'], 'F & ~G'),
];

const META = ['F', 'G', 'H'] as const;

function metaVars(f: Formula, out = new Set<string>()): Set<string> {
  if (f.kind === 'atom') out.add(f.name);
  else if (f.kind === 'not') metaVars(f.f, out);
  else if (f.kind !== 'const') {
    metaVars(f.l, out);
    metaVars(f.r, out);
  }
  return out;
}

function instantiate(pattern: Formula, s: ReadonlyMap<string, Formula>): Formula {
  switch (pattern.kind) {
    case 'atom':
      return s.get(pattern.name) ?? pattern;
    case 'const':
      return pattern;
    case 'not':
      return { kind: 'not', f: instantiate(pattern.f, s) };
    default:
      return bin(pattern.kind, instantiate(pattern.l, s), instantiate(pattern.r, s));
  }
}

function match(pattern: Formula, f: Formula, s: Map<string, Formula>): boolean {
  if (pattern.kind === 'atom') {
    const bound = s.get(pattern.name);
    if (bound) return tex(bound) === tex(f);
    s.set(pattern.name, f);
    return true;
  }
  if (pattern.kind === 'const') return f.kind === 'const' && f.value === pattern.value;
  if (pattern.kind === 'not') return f.kind === 'not' && match(pattern.f, f.f, s);
  return f.kind === pattern.kind && match(pattern.l, f.l, s) && match(pattern.r, f.r, s);
}

const ruleTex = (r: Rule, name?: string) =>
  `\\{${r.premises.map((f) => texP(f)).join(', ')}\\} \\vdash${name ? `_{${name}}` : ''} ${texP(r.conclusion)}`;

function randomPiece(rng: Rng, atoms: readonly string[]): Formula {
  const roll = rng.next();
  const a = atom(rng.pick(atoms));
  if (roll < 0.6) return a;
  if (roll < 0.75) return neg(a);
  let b = atom(rng.pick(atoms));
  while (b.kind === 'atom' && a.kind === 'atom' && b.name === a.name) b = atom(rng.pick(atoms));
  return bin(rng.pick(['and', 'or', 'imp'] as const), a, rng.chance(0.25) ? neg(b) : b);
}

interface DNode {
  formula: Formula;
  rule?: number;
  subst?: Map<string, Formula>;
  children: DNode[];
  depth: number;
}

function buildDerivation(
  rng: Rng,
  rules: readonly Rule[],
  target: number,
  maxDepth: number,
): DNode | undefined {
  const atoms = ['A', 'B', 'C', 'D'];
  const fill = (r: Rule, s: Map<string, Formula>) => {
    for (const p of r.premises)
      for (const v of metaVars(p)) if (!s.has(v)) s.set(v, randomPiece(rng, atoms));
    for (const v of metaVars(r.conclusion)) if (!s.has(v)) s.set(v, randomPiece(rng, atoms));
  };
  const expand = (node: DNode, ri: number, s: Map<string, Formula>) => {
    node.rule = ri;
    node.subst = s;
    node.children = rules[ri].premises.map((p) => ({
      formula: instantiate(p, s),
      children: [],
      depth: node.depth + 1,
    }));
  };
  const rootRule = rng.int(0, rules.length - 1);
  const s0 = new Map<string, Formula>();
  fill(rules[rootRule], s0);
  const root: DNode = {
    formula: instantiate(rules[rootRule].conclusion, s0),
    children: [],
    depth: 0,
  };
  expand(root, rootRule, s0);
  let internal = 1;
  for (let tries = 0; internal < target && tries < 40; tries++) {
    const leaves: DNode[] = [];
    const walk = (n: DNode) => {
      if (n.children.length === 0) leaves.push(n);
      else n.children.forEach(walk);
    };
    walk(root);
    const open = leaves.filter((l) => l.depth < maxDepth);
    if (open.length === 0) break;
    const leaf = rng.pick(open);
    const order = rng.shuffle(rules.map((_, i) => i));
    for (const ri of order) {
      const s = new Map<string, Formula>();
      if (!match(rules[ri].conclusion, leaf.formula, s)) continue;
      fill(rules[ri], s);
      const premises = rules[ri].premises.map((p) => instantiate(p, s));
      if (premises.some((p) => size(p) > 6 || hasTrivialBinary(p) || tex(p) === tex(root.formula)))
        continue;
      // Avoid pointless steps that reproduce their own conclusion as a premise.
      if (premises.some((p) => tex(p) === tex(leaf.formula))) continue;
      expand(leaf, ri, s);
      internal++;
      break;
    }
  }
  return internal >= target ? root : undefined;
}

/** No trivial formulas, and no formula is used (transitively) to derive itself. */
function derivationIsClean(root: DNode, maxUnique: number): boolean {
  const below = (n: DNode): Set<string> => {
    const out = new Set<string>();
    const walk = (m: DNode) => {
      out.add(tex(m.formula));
      m.children.forEach(walk);
    };
    n.children.forEach(walk);
    return out;
  };
  const all = below(root);
  all.add(tex(root.formula));
  if (all.size > maxUnique) return false;
  const check = (n: DNode): boolean =>
    !hasTrivialBinary(n.formula) &&
    (n.children.length === 0 || !below(n).has(tex(n.formula))) &&
    n.children.every(check);
  return check(root);
}

export const calculusTask: TaskGenerator = {
  id: 'calculus-derivation',
  title: 'Derivation in a given calculus',
  chapter: 6,
  taskTypes: ['calculus-derivations', 'calculus-soundness'],
  blurb:
    'Derive a formula from premises with a small set of derivation rules, then decide whether another rule is correct.',
  generate: (rng, seed, level) => {
    const C = byLevel(level, {
      // steps = rule applications in the final derivation (exam: at most 5).
      'very-easy': { rules: [3, 3], steps: [2, 2], leaves: [2, 3], unique: 6, depth: 2 },
      medium: { rules: [3, 4], steps: [3, 5], leaves: [2, 5], unique: 9, depth: 4 },
      hard: { rules: [4, 5], steps: [6, 8], leaves: [3, 7], unique: 14, depth: 5 },
    });
    let root: DNode | undefined;
    let chosen: number[] = [];
    for (let attempt = 0; attempt < 600 && !root; attempt++) {
      chosen = rng
        .shuffle(DERIVATION_RULES.map((_, i) => i))
        .slice(0, rng.int(C.rules[0], C.rules[1]));
      const candidate = buildDerivation(
        rng,
        chosen.map((i) => DERIVATION_RULES[i]),
        rng.int(C.steps[0], C.steps[1]),
        C.depth,
      );
      if (!candidate) continue;
      const used = new Set<number>();
      const leaves = new Set<string>();
      const applied = new Set<string>();
      const walk = (n: DNode) => {
        if (n.rule !== undefined) {
          used.add(n.rule);
          applied.add(tex(n.formula));
        }
        if (n.children.length === 0) leaves.add(tex(n.formula));
        n.children.forEach(walk);
      };
      walk(candidate);
      if (
        applied.size < C.steps[0] ||
        applied.size > C.steps[1] ||
        used.size < 2 ||
        leaves.size < C.leaves[0] ||
        leaves.size > C.leaves[1] ||
        leaves.has(tex(candidate.formula))
      )
        continue;
      if (!derivationIsClean(candidate, C.unique)) continue;
      root = candidate;
    }
    const tree = root as DNode;
    const rules = chosen.map((i) => DERIVATION_RULES[i]);

    // Linearize (post-order, each formula once).
    const lines: { f: Formula; why: string }[] = [];
    const lineOf = new Map<string, number>();
    const premisesM = new Set<string>();
    const visit = (n: DNode): number => {
      const key = tex(n.formula);
      if (lineOf.has(key)) return lineOf.get(key) as number;
      if (n.rule === undefined) {
        premisesM.add(key);
        lines.push({ f: n.formula, why: 'in $M$' });
      } else {
        const refs = n.children.map(visit);
        const s = n.subst as Map<string, Formula>;
        const r = rules[n.rule];
        const vars = META.filter((v) =>
          [...r.premises, r.conclusion].some((p) => metaVars(p).has(v)),
        );
        lines.push({
          f: n.formula,
          why: `$R_{${n.rule + 1}}$ on ${refs.map((x) => `(${x})`).join(', ')} with $${vars
            .map((v) => `${v} := ${texP(s.get(v) as Formula)}`)
            .join(',\\ ')}$`,
        });
      }
      lineOf.set(key, lines.length);
      return lines.length;
    };
    visit(tree);
    const M = [...premisesM].map((k) => lines.find((l) => tex(l.f) === k)?.f as Formula);
    const shownM = rng.shuffle(M);

    // Correctness question.
    const cand = rng.pick(RULE_CANDIDATES);
    const vars = META.filter((v) =>
      [...cand.premises, cand.conclusion].some((p) => metaVars(p).has(v)),
    );
    const verdict = P.entails(cand.premises, cand.conclusion);
    const tt = P.truthTable([...cand.premises, cand.conclusion]);
    const bit = (b: boolean) => (b ? '1' : '0');
    const rows = tt.rows.map((r) => [
      ...vars.map((v) => bit(r.assignment.get(v) ?? false)),
      ...r.values.map(bit),
    ]);
    const head = [
      ...vars.map((v) => `$${v}$`),
      ...cand.premises.map((p) => `$${texP(p)}$`),
      `$${texP(cand.conclusion)}$`,
    ];
    const correctnessSolution: Block[] = verdict.holds
      ? [
          text(
            `The rule is correct. Treat $${vars.join(', ')}$ as atomic formulas: in every row of the truth table in which all premises are $1$, the conclusion is $1$ too, so the premises entail the conclusion. Since every instantiation of $${vars.join(', ')}$ only produces such rows, $N \\vdash_R G$ implies $N \\models G$ (Definition 6.21).`,
          ),
          table(head, rows),
        ]
      : [
          text(
            `The rule is not correct. Instantiate $${vars.map((v, i) => `${v} := ${String.fromCharCode(65 + i)}`).join(',\\ ')}$ and take the assignment $${vars
              .map(
                (v, i) =>
                  `${String.fromCharCode(65 + i)} = ${bit(verdict.witness.get(v) ?? false)}`,
              )
              .join(
                ',\\ ',
              )}$: all premises are true but the conclusion is false, so the premises do not entail the conclusion.`,
          ),
          table(head, rows),
        ];

    return {
      generator: 'calculus-derivation',
      seed,
      intro: [
        text(
          'Let $K = \\{' +
            rules.map((_, i) => `R_{${i + 1}}`).join(', ') +
            '\\}$ be the calculus with the following derivation rules, where $F$, $G$, $H$ stand for arbitrary formulas:',
        ),
        math(
          `\\begin{array}{l} ${rules.map((r, i) => ruleTex(r, `R_{${i + 1}}`)).join(' \\\\[4pt] ')} \\end{array}`,
        ),
        text('Let'),
        math(
          setDisplay(
            'M',
            shownM.map((f) => texP(f)),
          ),
        ),
        text(
          'Formulas are written with all parentheses. A rule applies only to the exact syntactic form: $(A \\vee B) \\vee C$ and $A \\vee (B \\vee C)$ are different formulas here.',
        ),
      ],
      parts: [
        {
          label: 'a',
          prompt: [
            text(
              `Show that $M \\vdash_K ${texP(tree.formula)}$. Give the derivation as a numbered list; for each step, name the rule, the formulas it is applied to, and the instantiation of $F$, $G$, $H$.`,
            ),
          ],
          solution: [
            text('Work backwards from the goal and ask which rule can produce it. One derivation:'),
            table(
              ['', 'Formula', 'Justification'],
              lines.map((l, i) => [`(${i + 1})`, `$${texP(l.f)}$`, l.why]),
            ),
            text(
              'Derivations with a different order, or with other rules, are just as correct as long as each step is an exact syntactic instance of a rule.',
            ),
          ],
        },
        {
          label: 'b',
          prompt: [
            text('Is the following derivation rule correct? Justify your answer.'),
            math(ruleTex(cand)),
          ],
          solution: correctnessSolution,
        },
      ],
    };
  },
};

// ───────────────────────────── prenex form ─────────────────────────────

let pid = 0;
const pv = (name: string): Term => ({ kind: 'var', name, id: pid++ });
const pp = (name: string, ...vars: string[]): PFormula => ({
  kind: 'pred',
  name,
  args: vars.map(pv),
});
const pq = (kind: 'forall' | 'exists', v: string, f: PFormula): PFormula => ({
  kind,
  v,
  vid: pid++,
  f,
});
const pnot = (f: PFormula): PFormula => ({ kind: 'not', f });
const pbin = (kind: 'and' | 'or' | 'imp', l: PFormula, r: PFormula): PFormula => ({ kind, l, r });

function hasQuantifier(f: PFormula): boolean {
  switch (f.kind) {
    case 'forall':
    case 'exists':
      return true;
    case 'pred':
      return false;
    case 'not':
      return hasQuantifier(f.f);
    default:
      return hasQuantifier(f.l) || hasQuantifier(f.r);
  }
}

function randomQuantBlock(rng: Rng, preds: string[], depth: number): PFormula {
  const v = rng.pick(['x', 'y', 'x', 'y', 'z']);
  const other = rng.pick(['x', 'y', 'z'].filter((w) => w !== v));
  const name = preds.shift() ?? 'S';
  const body1 = rng.chance(0.5) ? pp(name, v) : pp(name, v, other);
  let body: PFormula = body1;
  if (depth > 0 && rng.chance(0.6)) {
    body = pbin(
      rng.pick(['and', 'or', 'imp'] as const),
      body1,
      randomQuantBlock(rng, preds, depth - 1),
    );
  } else if (rng.chance(0.4)) {
    const name2 = preds.shift() ?? 'T';
    body = pbin(rng.pick(['and', 'or'] as const), body1, pp(name2, rng.chance(0.5) ? v : other));
  }
  return pq(rng.pick(['forall', 'exists'] as const), v, body);
}

function countQuantifiers(f: PFormula): number {
  switch (f.kind) {
    case 'pred':
      return 0;
    case 'not':
      return countQuantifiers(f.f);
    case 'forall':
    case 'exists':
      return 1 + countQuantifiers(f.f);
    default:
      return countQuantifiers(f.l) + countQuantifiers(f.r);
  }
}

function binderNames(f: PFormula, out: string[] = []): string[] {
  switch (f.kind) {
    case 'forall':
    case 'exists':
      out.push(f.v);
      binderNames(f.f, out);
      break;
    case 'not':
      binderNames(f.f, out);
      break;
    case 'pred':
      break;
    default:
      binderNames(f.l, out);
      binderNames(f.r, out);
  }
  return out;
}

/** Renames bound variables so that the formula is rectified (Definition 6.37, Lemma 6.9). */
function rectify(f: PFormula): PFormula {
  const used = new Set(freeVariables(f));
  const fresh = ['u', 'v', 'w', 'x1', 'y1', 'z1'];
  const rename = (g: PFormula, env: ReadonlyMap<string, string>): PFormula => {
    switch (g.kind) {
      case 'pred':
        return {
          ...g,
          args: g.args.map((t) =>
            t.kind === 'var' ? { ...t, name: env.get(t.name) ?? t.name } : t,
          ),
        };
      case 'not':
        return pnot(rename(g.f, env));
      case 'forall':
      case 'exists': {
        let name = g.v;
        if (used.has(name)) name = fresh.find((x) => !used.has(x)) as string;
        used.add(name);
        const env2 = new Map(env);
        env2.set(g.v, name);
        return { ...g, v: name, f: rename(g.f, env2) };
      }
      default:
        return { kind: g.kind, l: rename(g.l, env), r: rename(g.r, env) };
    }
  };
  return rename(f, new Map());
}

/** Replaces F → G by ¬F ∨ G wherever a quantifier is involved. */
function eliminateQuantifiedArrows(f: PFormula): PFormula {
  switch (f.kind) {
    case 'pred':
      return f;
    case 'not':
      return pnot(eliminateQuantifiedArrows(f.f));
    case 'forall':
    case 'exists':
      return { ...f, f: eliminateQuantifiedArrows(f.f) };
    case 'imp':
      if (hasQuantifier(f))
        return pbin('or', pnot(eliminateQuantifiedArrows(f.l)), eliminateQuantifiedArrows(f.r));
      return f;
    default:
      return { kind: f.kind, l: eliminateQuantifiedArrows(f.l), r: eliminateQuantifiedArrows(f.r) };
  }
}

/** One rewrite towards prenex form (negations first, then quantifier pulls), or undefined. */
function prenexStep(f: PFormula): { f: PFormula; why: string } | undefined {
  // Negation pushes over subformulas containing quantifiers.
  const pushNeg = (g: PFormula): { f: PFormula; why: string } | undefined => {
    if (g.kind === 'not' && hasQuantifier(g.f)) {
      const h = g.f;
      if (h.kind === 'forall')
        return { f: pq('exists', h.v, pnot(h.f)), why: 'Lemma 6.7, rule 1)' };
      if (h.kind === 'exists')
        return { f: pq('forall', h.v, pnot(h.f)), why: 'Lemma 6.7, rule 2)' };
      if (h.kind === 'not') return { f: h.f, why: 'double negation; Lemma 6.1, rule 7)' };
      if (h.kind === 'and')
        return { f: pbin('or', pnot(h.l), pnot(h.r)), why: 'de Morgan; Lemma 6.1, rule 8)' };
      if (h.kind === 'or')
        return { f: pbin('and', pnot(h.l), pnot(h.r)), why: 'de Morgan; Lemma 6.1, rule 8)' };
    }
    return descend(g, pushNeg);
  };
  const pull = (g: PFormula): { f: PFormula; why: string } | undefined => {
    if (g.kind === 'and' || g.kind === 'or') {
      const num = (q: 'forall' | 'exists') =>
        g.kind === 'and' ? (q === 'forall' ? 7 : 9) : q === 'forall' ? 8 : 10;
      if (g.l.kind === 'forall' || g.l.kind === 'exists')
        return {
          f: pq(g.l.kind, g.l.v, pbin(g.kind, g.l.f, g.r)),
          why: `Lemma 6.7, rule ${num(g.l.kind)})`,
        };
      if (g.r.kind === 'forall' || g.r.kind === 'exists')
        return {
          f: pq(g.r.kind, g.r.v, pbin(g.kind, g.l, g.r.f)),
          why: `Lemma 6.7, rule ${num(g.r.kind)}), with commutativity; Lemma 6.1, rule 2)`,
        };
    }
    return descend(g, pull);
  };
  return pushNeg(f) ?? pull(f);
}

function descend(
  g: PFormula,
  rec: (h: PFormula) => { f: PFormula; why: string } | undefined,
): { f: PFormula; why: string } | undefined {
  switch (g.kind) {
    case 'pred':
      return undefined;
    case 'not': {
      const r = rec(g.f);
      return r && { f: pnot(r.f), why: r.why };
    }
    case 'forall':
    case 'exists': {
      const r = rec(g.f);
      return r && { f: { ...g, f: r.f }, why: r.why };
    }
    default: {
      const l = rec(g.l);
      if (l) return { f: { kind: g.kind, l: l.f, r: g.r }, why: l.why };
      const r = rec(g.r);
      return r && { f: { kind: g.kind, l: g.l, r: r.f }, why: r.why };
    }
  }
}

function prenexFormula(rng: Rng, level: Level): PFormula {
  const C = byLevel(level, {
    'very-easy': { leftDepth: 0, rightQ: 0, neg: 0, q: [1, 2], clash: false },
    medium: { leftDepth: 1, rightQ: 0.75, neg: 0.45, q: [2, 3], clash: true },
    hard: { leftDepth: 2, rightQ: 1, neg: 0.6, q: [3, 4], clash: true },
  });
  for (let attempt = 0; ; attempt++) {
    const preds = ['P', 'Q', 'R', 'S'];
    const left = randomQuantBlock(rng, preds, C.leftDepth);
    const rightQ = rng.chance(C.rightQ);
    const right = rightQ
      ? randomQuantBlock(rng, preds, level === 'hard' ? 1 : 0)
      : pp(preds.shift() ?? 'S', rng.pick(['x', 'y']));
    const l = rng.chance(C.neg) ? pnot(left) : left;
    const r = rightQ && rng.chance(0.3) ? pnot(right) : right;
    const ops =
      level === 'very-easy' ? (['and', 'or'] as const) : (['imp', 'imp', 'and', 'or'] as const);
    const f = pbin(rng.pick(ops), l, r);
    const q = countQuantifiers(f);
    const names = binderNames(f);
    const clash =
      new Set(names).size < names.length || names.some((n) => freeVariables(f).includes(n));
    if (q >= C.q[0] && q <= C.q[1] && (clash || !C.clash || attempt > 30)) return f;
  }
}

export const prenexTask: TaskGenerator = {
  id: 'prenex-form',
  title: 'Rectified and prenex form',
  chapter: 6,
  taskTypes: ['prenex-form', 'free-variables'],
  blurb:
    'Identify free variables, rectify, and transform a predicate formula into prenex form step by step.',
  generate: (rng, seed, level) => {
    const f = prenexFormula(rng, level);
    const lines: ChainLine[] = [{ tex: predicateTex(f) }];
    const r = rectify(f);
    if (predicateTex(r) !== predicateTex(f))
      lines.push({ tex: predicateTex(r), why: 'rename bound variables (Lemma 6.9)' });
    let g = eliminateQuantifiedArrows(r);
    if (predicateTex(g) !== lines[lines.length - 1].tex)
      lines.push({ tex: predicateTex(g), why: '$F \\rightarrow G \\equiv \\neg F \\vee G$' });
    for (let step = 0; step < 20; step++) {
      const next = prenexStep(g);
      if (!next) break;
      g = next.f;
      lines.push({ tex: predicateTex(g), why: next.why });
    }
    const freeText = `Free symbols: ${freeSymbolsText(f)}. Predicate symbols are always free (§6.6.3); a variable occurrence is free if it lies outside the scope of every quantifier for that name. Free symbols are underlined:`;
    return {
      generator: 'prenex-form',
      seed,
      intro: [text('Consider the formula of predicate logic'), math(`F = ${predicateTex(f)}`)],
      parts: [
        {
          label: 'a',
          prompt: [text('Which symbols occur free in $F$?')],
          solution: [text(freeText), math(predicateTex(f, true))],
        },
        {
          label: 'b',
          prompt: [
            text(
              'Transform $F$ into an equivalent formula in rectified form and then into prenex form. Justify every step with the equivalence used.',
            ),
          ],
          solution: [
            chain(lines),
            text(
              'Free variables stay untouched; only bound ones may be renamed, to names that do not occur elsewhere. Pulling a quantifier over $H$ is only allowed because the formula is rectified, so the bound variable does not occur free in $H$. Pulling quantifiers out in a different order may give a different, equally correct prenex form.',
            ),
          ],
        },
      ],
    };
  },
};

// ───────────────────────────── normal forms ─────────────────────────────

export const normalFormTask: TaskGenerator = {
  id: 'normal-forms',
  title: 'Truth table, CNF and DNF',
  chapter: 6,
  taskTypes: ['normal-forms', 'propositional-semantics'],
  blurb:
    'Compute the function table, read off canonical normal forms, and derive a CNF by equivalence transformations.',
  generate: (rng, seed, level) => {
    const C = byLevel(level, {
      'very-easy': { atoms: ['A', 'B'], depth: 2, size: [4, 6], ones: [1, 3], steps: [2, 4] },
      medium: { atoms: ['A', 'B', 'C'], depth: 3, size: [6, 9], ones: [2, 6], steps: [3, 5] },
      hard: { atoms: ['A', 'B', 'C', 'D'], depth: 3, size: [10, 14], ones: [4, 12], steps: [5, 9] },
    });
    const rows = 2 ** C.atoms.length;
    let f: Formula = atom('A');
    for (let attempt = 0; attempt < 3000; attempt++) {
      f = randomFormula(rng, C.atoms, C.depth);
      if (P.atoms(f).length !== C.atoms.length || size(f) > C.size[1] || size(f) < C.size[0])
        continue;
      const ones = P.truthTable([f]).rows.filter((r) => r.values[0]).length;
      if (ones < C.ones[0] || ones > C.ones[1]) continue;
      const steps = P.cnfSteps(f);
      if (steps.length < C.steps[0] || steps.length > C.steps[1]) continue;
      break;
    }
    const tt = P.truthTable([f]);
    const bit = (b: boolean) => (b ? '1' : '0');
    const { block, clauses } = cnfChain(f);
    const ones = tt.rows.filter((r) => r.values[0]).length;
    return {
      generator: 'normal-forms',
      seed,
      intro: [text('Consider the formula'), math(`F = ${tex(f)}`)],
      parts: [
        {
          label: 'a',
          prompt: [text('Give the function table of $F$. Is $F$ satisfiable? Is it a tautology?')],
          solution: [
            table(
              [...tt.atoms.map((a) => `$${a}$`), '$F$'],
              tt.rows.map((r) => [
                ...tt.atoms.map((a) => bit(r.assignment.get(a) ?? false)),
                bit(r.values[0]),
              ]),
            ),
            text(`$F$ is true in ${ones} of ${rows} rows: satisfiable, but not a tautology.`),
          ],
        },
        {
          label: 'b',
          prompt: [
            text(
              'Read off a formula in DNF and a formula in CNF equivalent to $F$ from the table.',
            ),
          ],
          solution: [
            text('DNF: one conjunction per row with value $1$ (proof of Theorem 6.4):'),
            math(P.canonicalDnf(f)),
            text(
              'CNF: one disjunction per row with value $0$, each literal negated relative to that row:',
            ),
            math(P.canonicalCnf(f)),
          ],
        },
        {
          label: 'c',
          prompt: [
            text(
              'Transform $F$ into CNF using only the equivalences of Lemma 6.1, and give the clause set $\\mathcal{K}(F)$.',
            ),
          ],
          solution: [
            block,
            text(`$\\mathcal{K}(F) = \\{${clauses.map(P.clauseTex).join(', ')}\\}$`),
            text(
              'A CNF is not unique: your result may differ and still be correct. Check that it has the same function table.',
            ),
          ],
        },
      ],
    };
  },
};
