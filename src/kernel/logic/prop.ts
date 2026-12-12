/**
 * Propositional logic (§2.3, §6.5): parsing, semantics, normal forms and the
 * resolution calculus. Every verdict comes with a witness (an assignment, a
 * literal, a clause) so the UI can explain it.
 */
import { fails, holds, type Verdict } from '../core';

export type Formula =
  | { readonly kind: 'atom'; readonly name: string }
  | { readonly kind: 'const'; readonly value: boolean }
  | { readonly kind: 'not'; readonly f: Formula }
  | { readonly kind: 'and' | 'or' | 'imp' | 'iff'; readonly l: Formula; readonly r: Formula };

export type ParseResult =
  | { readonly ok: true; readonly formula: Formula }
  | { readonly ok: false; readonly error: string; readonly at: number };

type Token = { t: string; pos: number };

const SYMBOLS: readonly (readonly [string, string])[] = [
  ['<->', 'iff'],
  ['<=>', 'iff'],
  ['↔', 'iff'],
  ['⇔', 'iff'],
  ['->', 'imp'],
  ['=>', 'imp'],
  ['→', 'imp'],
  ['⇒', 'imp'],
  ['/\\', 'and'],
  ['∧', 'and'],
  ['&&', 'and'],
  ['&', 'and'],
  ['\\/', 'or'],
  ['∨', 'or'],
  ['||', 'or'],
  ['|', 'or'],
  ['¬', 'not'],
  ['~', 'not'],
  ['!', 'not'],
  ['-', 'not'],
  ['(', '('],
  [')', ')'],
  ['⊤', 'top'],
  ['⊥', 'bot'],
];

function tokenize(src: string): Token[] | { error: string; at: number } {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) {
      i++;
      continue;
    }
    const sym = SYMBOLS.find(([s]) => src.startsWith(s, i));
    if (sym) {
      out.push({ t: sym[1], pos: i });
      i += sym[0].length;
      continue;
    }
    const word = /^[A-Za-z][A-Za-z0-9_]*/.exec(src.slice(i));
    if (word) {
      const w = word[0];
      const lower = w.toLowerCase();
      const kw: Record<string, string> = {
        and: 'and',
        or: 'or',
        not: 'not',
        true: 'top',
        false: 'bot',
      };
      out.push({ t: kw[lower] ?? `atom:${w}`, pos: i });
      i += w.length;
      continue;
    }
    if (src[i] === '0' || src[i] === '1') {
      out.push({ t: src[i] === '1' ? 'top' : 'bot', pos: i });
      i++;
      continue;
    }
    return { error: `Unexpected character “${src[i]}”`, at: i };
  }
  return out;
}

/**
 * Parses with precedence ¬ > ∧ > ∨ > → > ↔ (→ and ↔ right-associative).
 * Accepts ¬ ~ ! -, ∧ & /\ and, ∨ | \/ or, → -> =>, ↔ <-> <=>, ⊤/1, ⊥/0.
 */
export function parseFormula(src: string): ParseResult {
  const tokens = tokenize(src);
  if (!Array.isArray(tokens)) return { ok: false, ...tokens };
  let i = 0;
  const peek = () => tokens[i]?.t;
  const err = (msg: string): never => {
    throw { msg, at: tokens[i]?.pos ?? src.length };
  };
  const binary =
    (next: () => Formula, op: 'and' | 'or'): (() => Formula) =>
    () => {
      let l = next();
      while (peek() === op) {
        i++;
        l = { kind: op, l, r: next() };
      }
      return l;
    };
  const unary = (): Formula => {
    const t = peek();
    if (t === 'not') {
      i++;
      return { kind: 'not', f: unary() };
    }
    if (t === '(') {
      i++;
      const f = iff();
      if (peek() !== ')') err('Missing “)”');
      i++;
      return f;
    }
    if (t === 'top' || t === 'bot') {
      i++;
      return { kind: 'const', value: t === 'top' };
    }
    if (t?.startsWith('atom:')) {
      i++;
      return { kind: 'atom', name: t.slice(5) };
    }
    return err(t === undefined ? 'Unexpected end of formula' : 'Expected an atom, ¬ or “(”');
  };
  const and = binary(unary, 'and');
  const or = binary(and, 'or');
  const imp = (): Formula => {
    const l = or();
    if (peek() === 'imp') {
      i++;
      return { kind: 'imp', l, r: imp() };
    }
    return l;
  };
  function iff(): Formula {
    const l = imp();
    if (peek() === 'iff') {
      i++;
      return { kind: 'iff', l, r: iff() };
    }
    return l;
  }
  try {
    const f = iff();
    if (i < tokens.length) err('Unexpected symbol');
    return { ok: true, formula: f };
  } catch (e) {
    const { msg, at } = e as { msg: string; at: number };
    return { ok: false, error: msg, at };
  }
}

export type Assignment = ReadonlyMap<string, boolean>;

export function evaluate(f: Formula, a: Assignment): boolean {
  switch (f.kind) {
    case 'atom':
      return a.get(f.name) ?? false;
    case 'const':
      return f.value;
    case 'not':
      return !evaluate(f.f, a);
    case 'and':
      return evaluate(f.l, a) && evaluate(f.r, a);
    case 'or':
      return evaluate(f.l, a) || evaluate(f.r, a);
    case 'imp':
      return !evaluate(f.l, a) || evaluate(f.r, a);
    case 'iff':
      return evaluate(f.l, a) === evaluate(f.r, a);
  }
}

export function atoms(...fs: readonly Formula[]): string[] {
  const set = new Set<string>();
  const walk = (f: Formula): void => {
    if (f.kind === 'atom') set.add(f.name);
    else if (f.kind === 'not') walk(f.f);
    else if (f.kind !== 'const') {
      walk(f.l);
      walk(f.r);
    }
  };
  fs.forEach(walk);
  return [...set].sort();
}

/** All assignments to `names`, in truth-table order (0…0 first). */
export function assignments(names: readonly string[]): Assignment[] {
  const out: Assignment[] = [];
  for (let k = 0; k < 2 ** names.length; k++) {
    out.push(new Map(names.map((n, i) => [n, ((k >> (names.length - 1 - i)) & 1) === 1])));
  }
  return out;
}

export interface TruthRow {
  readonly assignment: Assignment;
  readonly values: readonly boolean[];
}

export function truthTable(fs: readonly Formula[]): { atoms: string[]; rows: TruthRow[] } {
  const names = atoms(...fs);
  return {
    atoms: names,
    rows: assignments(names).map((a) => ({ assignment: a, values: fs.map((f) => evaluate(f, a)) })),
  };
}

/** F ≡ G, with a distinguishing assignment on failure (Definition 2.6). */
export function equivalent(f: Formula, g: Formula): Verdict<Assignment> {
  for (const a of assignments(atoms(f, g))) if (evaluate(f, a) !== evaluate(g, a)) return fails(a);
  return holds();
}

/** {F₁,…,Fₖ} ⊨ G, with a counter-model on failure (Definition 2.7). */
export function entails(premises: readonly Formula[], g: Formula): Verdict<Assignment> {
  for (const a of assignments(atoms(...premises, g)))
    if (premises.every((p) => evaluate(p, a)) && !evaluate(g, a)) return fails(a);
  return holds();
}

export function satisfying(f: Formula): Assignment | undefined {
  return assignments(atoms(f)).find((a) => evaluate(f, a));
}

export function tautology(f: Formula): Verdict<Assignment> {
  const a = assignments(atoms(f)).find((x) => !evaluate(f, x));
  return a ? fails(a) : holds();
}

export interface Literal {
  readonly atom: string;
  readonly negated: boolean;
}

/** CNF recognizer (Definition 6.26); single literals and single clauses count. */
export function asCnf(f: Formula): Literal[][] | undefined {
  const lit = (x: Formula): Literal | undefined =>
    x.kind === 'atom'
      ? { atom: x.name, negated: false }
      : x.kind === 'not' && x.f.kind === 'atom'
        ? { atom: x.f.name, negated: true }
        : undefined;
  const flatten = (x: Formula, op: 'and' | 'or'): Formula[] =>
    x.kind === op ? [...flatten(x.l, op), ...flatten(x.r, op)] : [x];
  const clauses: Literal[][] = [];
  for (const c of flatten(f, 'and')) {
    const lits = flatten(c, 'or').map(lit);
    if (lits.some((l) => l === undefined)) return undefined;
    clauses.push(lits as Literal[]);
  }
  return clauses;
}

/** DNF recognizer (Definition 6.27). */
export function asDnf(f: Formula): Literal[][] | undefined {
  const swap = (x: Formula): Formula =>
    x.kind === 'and'
      ? { kind: 'or', l: swap(x.l), r: swap(x.r) }
      : x.kind === 'or'
        ? { kind: 'and', l: swap(x.l), r: swap(x.r) }
        : x;
  return asCnf(swap(f));
}

const litTex = (l: Literal) => (l.negated ? `\\neg ${l.atom}` : l.atom);

/** Canonical DNF from the 1-rows of the function table (proof of Theorem 6.4). */
export function canonicalDnf(f: Formula): string {
  const names = atoms(f);
  const terms = assignments(names)
    .filter((a) => evaluate(f, a))
    .map((a) => names.map((n) => litTex({ atom: n, negated: !a.get(n) })).join(' \\wedge '));
  if (terms.length === 0) return '\\bot';
  return terms.map((t) => (names.length > 1 && terms.length > 1 ? `(${t})` : t)).join(' \\vee ');
}

/** Canonical CNF from the 0-rows of the function table. */
export function canonicalCnf(f: Formula): string {
  const names = atoms(f);
  const clauses = assignments(names)
    .filter((a) => !evaluate(f, a))
    .map((a) => names.map((n) => litTex({ atom: n, negated: a.get(n) === true })).join(' \\vee '));
  if (clauses.length === 0) return '\\top';
  return clauses
    .map((c) => (names.length > 1 && clauses.length > 1 ? `(${c})` : c))
    .join(' \\wedge ');
}

/**
 * TeX rendering with explicit parentheses around every binary subformula,
 * except inside chains of the same associative operator (A ∧ B ∧ C).
 */
export function toTex(f: Formula, parent?: Formula['kind']): string {
  const op: Record<string, string> = {
    and: '\\wedge',
    or: '\\vee',
    imp: '\\rightarrow',
    iff: '\\leftrightarrow',
  };
  switch (f.kind) {
    case 'atom':
      return f.name;
    case 'const':
      return f.value ? '\\top' : '\\bot';
    case 'not':
      return `\\neg ${toTex(f.f, 'not')}`;
    default: {
      const s = `${toTex(f.l, f.kind)} ${op[f.kind]} ${toTex(f.r, f.kind)}`;
      const chain = parent === f.kind && (f.kind === 'and' || f.kind === 'or');
      return parent === undefined || chain ? s : `(${s})`;
    }
  }
}

// ───────────────────────── Resolution (§6.5.5) ─────────────────────────

/** A clause as a sorted set of literal strings: `A`, `¬A`. */
export type Clause = readonly string[];

export function negateLiteral(l: string): string {
  return l.startsWith('¬') ? l.slice(1) : `¬${l}`;
}

export function clause(lits: Iterable<string>): Clause {
  return [...new Set(lits)].sort(
    (a, b) => a.replace('¬', '').localeCompare(b.replace('¬', '')) || a.length - b.length,
  );
}

export function clauseKey(c: Clause): string {
  return c.join(',');
}

export function clauseTex(c: Clause): string {
  return c.length === 0
    ? '\\emptyset'
    : `\\{${c.map((l) => l.replace('¬', '\\neg ')).join(', ')}\\}`;
}

/** Parses `{A, ¬B}`, `A, !B`, `{}` / `∅` into a clause. */
export function parseClause(src: string): Clause | undefined {
  const s = src.trim().replace(/^\{/, '').replace(/\}$/, '').trim();
  if (s === '' || s === '∅') return [];
  const lits = s
    .split(/[,;]/)
    .map((x) => x.trim())
    .map((x) => x.replace(/^(~|!|-|not\s+)/i, '¬'));
  if (lits.some((l) => !/^¬?[A-Za-z][A-Za-z0-9_]*$/.test(l))) return undefined;
  return clause(lits);
}

/** Clause set 𝒦(F) of a formula in CNF (Definition 6.29). */
export function clausesOf(f: Formula): Clause[] | undefined {
  const cnf = asCnf(f);
  return cnf?.map((c) => clause(c.map((l) => (l.negated ? `¬${l.atom}` : l.atom))));
}

/** All resolvents of two clauses (Definition 6.30). */
export function resolvents(k1: Clause, k2: Clause): Clause[] {
  const out: Clause[] = [];
  for (const l of k1) {
    if (k2.includes(negateLiteral(l))) {
      out.push(clause([...k1.filter((x) => x !== l), ...k2.filter((x) => x !== negateLiteral(l))]));
    }
  }
  return out;
}

export type StepError =
  | { readonly reason: 'no-complementary-pair' }
  | { readonly reason: 'wrong-resolvent'; readonly expected: readonly Clause[] }
  | { readonly reason: 'two-pairs-at-once'; readonly expected: readonly Clause[] };

/** Is `k` a resolvent of `k1` and `k2`? Explains common mistakes. */
export function checkResolutionStep(k1: Clause, k2: Clause, k: Clause): Verdict<StepError> {
  const rs = resolvents(k1, k2);
  if (rs.length === 0) return fails({ reason: 'no-complementary-pair' as const });
  if (rs.some((r) => clauseKey(r) === clauseKey(k))) return holds();
  const pairs = k1.filter((l) => k2.includes(negateLiteral(l)));
  if (pairs.length >= 2) {
    const all = clause([
      ...k1.filter((x) => !pairs.includes(x)),
      ...k2.filter((x) => !pairs.map(negateLiteral).includes(x)),
    ]);
    if (clauseKey(all) === clauseKey(k))
      return fails({ reason: 'two-pairs-at-once' as const, expected: rs });
  }
  return fails({ reason: 'wrong-resolvent' as const, expected: rs });
}

/**
 * Searches a resolution refutation (∅ derivable) by saturation. Returns the
 * derivation steps (indices into the growing clause list) or undefined.
 */
export function refute(
  initial: readonly Clause[],
  limit = 2000,
): { clauses: Clause[]; steps: { from: [number, number]; result: number }[] } | undefined {
  const clauses: Clause[] = [];
  const index = new Map<string, number>();
  const add = (c: Clause) => {
    const k = clauseKey(c);
    if (!index.has(k)) {
      index.set(k, clauses.length);
      clauses.push(c);
    }
    return index.get(k) as number;
  };
  initial.forEach(add);
  const parent = new Map<number, [number, number]>();
  for (let i = 0; i < clauses.length && clauses.length < limit; i++) {
    for (let j = 0; j < i; j++) {
      for (const r of resolvents(clauses[i], clauses[j])) {
        if (r.some((l) => r.includes(negateLiteral(l)))) continue; // skip tautologies
        const before = clauses.length;
        const id = add(r);
        if (clauses.length > before) parent.set(id, [j, i]);
        if (r.length === 0) {
          // Backtrack the used steps only.
          const used: { from: [number, number]; result: number }[] = [];
          const visit = (n: number) => {
            const p = parent.get(n);
            if (!p || used.some((u) => u.result === n)) return;
            visit(p[0]);
            visit(p[1]);
            used.push({ from: p, result: n });
          };
          visit(id);
          return { clauses, steps: used };
        }
      }
    }
  }
  return undefined;
}

// ─────────────────── Equivalence transformations (§6.5.3) ───────────────────

export interface TransformStep {
  readonly formula: Formula;
  /** Which equivalences justify the step (Lemma 6.1 numbering). */
  readonly why: string;
}

const not = (f: Formula): Formula => ({ kind: 'not', f });
const bin = (kind: 'and' | 'or' | 'imp' | 'iff', l: Formula, r: Formula): Formula => ({
  kind,
  l,
  r,
});

/** Replaces F → G by ¬F ∨ G and F ↔ G by (¬F ∨ G) ∧ (F ∨ ¬G). */
export function eliminateArrows(f: Formula): Formula {
  switch (f.kind) {
    case 'atom':
    case 'const':
      return f;
    case 'not':
      return not(eliminateArrows(f.f));
    case 'imp':
      return bin('or', not(eliminateArrows(f.l)), eliminateArrows(f.r));
    case 'iff': {
      const l = eliminateArrows(f.l);
      const r = eliminateArrows(f.r);
      return bin('and', bin('or', not(l), r), bin('or', l, not(r)));
    }
    default:
      return bin(f.kind, eliminateArrows(f.l), eliminateArrows(f.r));
  }
}

/** Pushes negations to the atoms (de Morgan, double negation); expects no → / ↔. */
export function negationNormalForm(f: Formula): Formula {
  switch (f.kind) {
    case 'atom':
    case 'const':
      return f;
    case 'not': {
      const g = f.f;
      if (g.kind === 'atom') return f;
      if (g.kind === 'const') return { kind: 'const', value: !g.value };
      if (g.kind === 'not') return negationNormalForm(g.f);
      if (g.kind === 'and')
        return bin('or', negationNormalForm(not(g.l)), negationNormalForm(not(g.r)));
      if (g.kind === 'or')
        return bin('and', negationNormalForm(not(g.l)), negationNormalForm(not(g.r)));
      return negationNormalForm(not(eliminateArrows(g)));
    }
    case 'imp':
    case 'iff':
      return negationNormalForm(eliminateArrows(f));
    default:
      return bin(f.kind, negationNormalForm(f.l), negationNormalForm(f.r));
  }
}

/** Distributes ∨ over ∧ (Lemma 6.1, rule 6)); expects negation normal form. */
export function distributeOr(f: Formula): Formula {
  if (f.kind === 'and') return bin('and', distributeOr(f.l), distributeOr(f.r));
  if (f.kind !== 'or') return f;
  const l = distributeOr(f.l);
  const r = distributeOr(f.r);
  if (l.kind === 'and') return distributeOr(bin('and', bin('or', l.l, r), bin('or', l.r, r)));
  if (r.kind === 'and') return distributeOr(bin('and', bin('or', l, r.l), bin('or', l, r.r)));
  return bin('or', l, r);
}

const formulaKey = (f: Formula): string => toTex(f);

/** Rebuilds a CNF from clauses (each a list of literal formulas). */
function cnfFromLiterals(clauses: readonly (readonly Formula[])[]): Formula {
  const clauseFormula = (c: readonly Formula[]) => c.reduce((acc, l) => bin('or', acc, l));
  if (clauses.length === 0) return { kind: 'const', value: true };
  return clauses.map(clauseFormula).reduce((acc, c) => bin('and', acc, c));
}

/** Citation of rules of Lemma 6.1 in the script's style: "Lemma 6.1, rules 8), 7)". */
const lemma61 = (...rules: number[]) =>
  `Lemma 6.1, rule${rules.length > 1 ? 's' : ''} ${rules.map((r) => `${r})`).join(', ')}`;

/**
 * One parallel round of pushing negations inwards: every outermost negation
 * of a non-atom is rewritten once (de Morgan or double negation), as in
 * Example 6.15 of the script. Returns which rules were used.
 */
function pushNegationsOnce(f: Formula, used: Set<number>): Formula {
  switch (f.kind) {
    case 'atom':
    case 'const':
      return f;
    case 'not': {
      const g = f.f;
      if (g.kind === 'atom') return f;
      if (g.kind === 'const') return { kind: 'const', value: !g.value };
      if (g.kind === 'not') {
        used.add(7);
        return g.f;
      }
      if (g.kind === 'and' || g.kind === 'or') {
        used.add(8);
        return bin(g.kind === 'and' ? 'or' : 'and', not(g.l), not(g.r));
      }
      return not(pushNegationsOnce(g, used));
    }
    case 'imp':
    case 'iff':
      return f;
    default:
      return bin(f.kind, pushNegationsOnce(f.l, used), pushNegationsOnce(f.r, used));
  }
}

/**
 * One parallel round of the distributive law F ∨ (G ∧ H) ≡ (F ∨ G) ∧ (F ∨ H):
 * applied once at every outermost ∨ that has a ∧ directly below it.
 */
function distributeOnce(f: Formula, used: Set<number>): Formula {
  if (f.kind === 'and') return bin('and', distributeOnce(f.l, used), distributeOnce(f.r, used));
  if (f.kind !== 'or') return f;
  if (f.r.kind === 'and') {
    used.add(6);
    return bin('and', bin('or', f.l, f.r.l), bin('or', f.l, f.r.r));
  }
  if (f.l.kind === 'and') {
    used.add(6);
    used.add(2);
    return bin('and', bin('or', f.l.l, f.r), bin('or', f.l.r, f.r));
  }
  return bin('or', distributeOnce(f.l, used), distributeOnce(f.r, used));
}

const isNnf = (f: Formula): boolean =>
  f.kind === 'atom' || f.kind === 'const'
    ? true
    : f.kind === 'not'
      ? f.f.kind === 'atom'
      : f.kind !== 'imp' && f.kind !== 'iff' && isNnf(f.l) && isNnf(f.r);

const isCnfShape = (f: Formula): boolean => asCnf(f) !== undefined;

type Lit = Formula;
const litKey = (l: Lit) => toTex(l);
const complementary = (a: Lit, b: Lit) =>
  (a.kind === 'not' && litKey(a.f) === litKey(b)) ||
  (b.kind === 'not' && litKey(b.f) === litKey(a));

function literalLists(f: Formula): Lit[][] {
  const flat = (x: Formula, op: 'and' | 'or'): Formula[] =>
    x.kind === op ? [...flat(x.l, op), ...flat(x.r, op)] : [x];
  return flat(f, 'and').map((c) => flat(c, 'or'));
}

/**
 * CNF by equivalence transformations, in the style of Example 6.15: each step
 * applies one law (possibly at several places at once), and names it.
 * Order: eliminate → / ↔; push negations inwards; distribute; then clean up
 * (duplicate literals, clauses containing F ∨ ¬F, duplicate clauses,
 * absorbed clauses). Literal order is never changed silently.
 */
export function cnfSteps(f: Formula): TransformStep[] {
  const steps: TransformStep[] = [{ formula: f, why: '' }];
  const last = () => steps[steps.length - 1].formula;
  const push = (g: Formula, why: string) => {
    if (formulaKey(g) !== formulaKey(last())) steps.push({ formula: g, why });
  };
  push(
    eliminateArrows(f),
    '$F \\rightarrow G \\equiv \\neg F \\vee G$' +
      (hasIff(f)
        ? ', $F \\leftrightarrow G \\equiv (\\neg F \\vee G) \\wedge (F \\vee \\neg G)$'
        : ''),
  );
  for (let i = 0; i < 30 && !isNnf(last()); i++) {
    const used = new Set<number>();
    const g = pushNegationsOnce(last(), used);
    const names = [used.has(8) && 'de Morgan', used.has(7) && 'double negation'].filter(Boolean);
    push(g, `${names.join(' and ')}; ${lemma61(...[8, 7].filter((r) => used.has(r)))}`);
  }
  for (let i = 0; i < 30 && !isCnfShape(last()); i++) {
    const used = new Set<number>();
    const g = distributeOnce(last(), used);
    push(
      g,
      used.has(2)
        ? `distributive law, with commutativity; ${lemma61(6, 2)}`
        : `distributive law; ${lemma61(6)}`,
    );
  }
  // Clean-up, one kind of simplification per step.
  let cs = literalLists(last());
  const rebuild = (lists: Lit[][]) => cnfFromLiterals(lists);
  if (cs.some((c) => new Set(c.map(litKey)).size < c.length)) {
    cs = cs.map((c) => c.filter((l, i) => c.findIndex((m) => litKey(m) === litKey(l)) === i));
    push(
      rebuild(cs),
      `remove repeated literals (idempotence, with commutativity); ${lemma61(1, 2)}`,
    );
  }
  if (cs.some((c) => c.some((l) => c.some((m) => complementary(l, m))))) {
    cs = cs.filter((c) => !c.some((l) => c.some((m) => complementary(l, m))));
    push(
      rebuild(cs),
      `drop clauses containing $F \\vee \\neg F$, since $F \\vee \\neg F \\vee \\ldots \\equiv \\top$ and $\\top \\wedge G \\equiv G$; ${lemma61(11, 9)}`,
    );
  }
  const ckey = (c: Lit[]) => c.map(litKey).sort().join(',');
  if (new Set(cs.map(ckey)).size < cs.length) {
    cs = cs.filter((c, i) => cs.findIndex((d) => ckey(d) === ckey(c)) === i);
    push(rebuild(cs), `remove repeated clauses (idempotence); ${lemma61(1)}`);
  }
  const subsumes = (a: Lit[], b: Lit[]) =>
    a.length < b.length && a.every((l) => b.some((m) => litKey(m) === litKey(l)));
  if (cs.some((c) => cs.some((d) => subsumes(d, c)))) {
    cs = cs.filter((c) => !cs.some((d) => subsumes(d, c)));
    push(
      rebuild(cs),
      `drop clauses that contain another clause, since $F \\wedge (F \\vee G) \\equiv F$ (absorption); ${lemma61(4)}`,
    );
  }
  return steps;
}

function hasIff(f: Formula): boolean {
  if (f.kind === 'iff') return true;
  if (f.kind === 'not') return hasIff(f.f);
  if (f.kind === 'atom' || f.kind === 'const') return false;
  return hasIff(f.l) || hasIff(f.r);
}

/** The clause set of any formula, via `cnfSteps` (tautological clauses dropped). */
export function clauseSetOf(f: Formula): Clause[] {
  const steps = cnfSteps(f);
  const last = steps[steps.length - 1].formula;
  if (last.kind === 'const') return [];
  return clausesOf(last) ?? [];
}
