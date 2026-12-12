/**
 * Predicate logic syntax (Definitions 6.31–6.32): parsing and free/bound
 * occurrences of variables.
 *
 * Conventions: variables are u–z (optionally with digits), function symbols
 * f–h, predicate symbols are capitalized. Quantifiers: ∀x / Ax / forall x,
 * ∃x / Ex / exists x.
 */
export type Term =
  | { readonly kind: 'var'; readonly name: string; readonly id: number }
  | { readonly kind: 'fn'; readonly name: string; readonly args: readonly Term[] };

export type PFormula =
  | { readonly kind: 'pred'; readonly name: string; readonly args: readonly Term[] }
  | { readonly kind: 'not'; readonly f: PFormula }
  | { readonly kind: 'and' | 'or' | 'imp' | 'iff'; readonly l: PFormula; readonly r: PFormula }
  | {
      readonly kind: 'forall' | 'exists';
      readonly v: string;
      readonly vid: number;
      readonly f: PFormula;
    };

export type PParse =
  { ok: true; formula: PFormula; occurrences: number } | { ok: false; error: string };

const isVar = (s: string) => /^[u-z][0-9]*$/.test(s);

export function parsePredicate(src: string): PParse {
  const s = src.replace(/\s+/g, ' ');
  let i = 0;
  let nextId = 0;
  const ws = () => {
    while (s[i] === ' ') i++;
  };
  const eat = (...opts: string[]) => {
    ws();
    for (const o of opts)
      if (s.startsWith(o, i)) {
        i += o.length;
        return true;
      }
    return false;
  };
  const err = (m: string): never => {
    throw new Error(`${m} (at position ${i + 1})`);
  };
  const ident = () => {
    ws();
    const m = /^[A-Za-z][A-Za-z0-9]*/.exec(s.slice(i));
    if (!m) err('Expected a name');
    i += (m as RegExpExecArray)[0].length;
    return (m as RegExpExecArray)[0];
  };
  const term = (): Term => {
    const name = ident();
    if (eat('(')) {
      const args = [term()];
      while (eat(',')) args.push(term());
      if (!eat(')')) err('Missing “)” after function arguments');
      return { kind: 'fn', name, args };
    }
    if (isVar(name)) return { kind: 'var', name, id: nextId++ };
    return { kind: 'fn', name, args: [] }; // constant
  };
  const quant = (): PFormula | undefined => {
    ws();
    const save = i;
    let q: 'forall' | 'exists' | undefined;
    if (eat('∀', 'forall ', 'A ')) q = 'forall';
    else if (eat('∃', 'exists ', 'E ')) q = 'exists';
    else if (/^[AE][u-z]/.test(s.slice(i))) {
      q = s[i] === 'A' ? 'forall' : 'exists';
      i++;
    }
    if (!q) return undefined;
    const v = ident();
    if (!isVar(v)) {
      i = save;
      err('Quantifiers bind variables (u … z)');
    }
    const vid = nextId++;
    return { kind: q, v, vid, f: unary() };
  };
  function unary(): PFormula {
    if (eat('¬', '~', '!', 'not ')) return { kind: 'not', f: unary() };
    const qf = quant();
    if (qf) return qf;
    if (eat('(')) {
      const f = iff();
      if (!eat(')')) err('Missing “)”');
      return f;
    }
    const name = ident();
    if (!/^[A-Z]/.test(name)) err('Predicates start with a capital letter');
    const args: Term[] = [];
    if (eat('(')) {
      args.push(term());
      while (eat(',')) args.push(term());
      if (!eat(')')) err('Missing “)” after predicate arguments');
    }
    return { kind: 'pred', name, args };
  }
  const bin = (next: () => PFormula, kind: 'and' | 'or', toks: string[]) => (): PFormula => {
    let l = next();
    while (eat(...toks)) l = { kind, l, r: next() };
    return l;
  };
  const and = bin(unary, 'and', ['∧', '&', '/\\', 'and ']);
  const or = bin(and, 'or', ['∨', '|', '\\/', 'or ']);
  const imp = (): PFormula => {
    const l = or();
    if (eat('→', '->', '=>')) return { kind: 'imp', l, r: imp() };
    return l;
  };
  function iff(): PFormula {
    const l = imp();
    if (eat('↔', '<->', '<=>')) return { kind: 'iff', l, r: iff() };
    return l;
  }
  try {
    const formula = iff();
    ws();
    if (i < s.length) err('Unexpected symbol');
    return { ok: true, formula, occurrences: nextId };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export interface VarOccurrence {
  readonly name: string;
  readonly id: number;
  readonly free: boolean;
  /** Quantifier occurrence (the `x` in ∀x) rather than inside a term. */
  readonly binder: boolean;
}

/** Every variable occurrence in left-to-right order, marked free or bound. */
export function variableOccurrences(f: PFormula): VarOccurrence[] {
  const out: VarOccurrence[] = [];
  const terms = (ts: readonly Term[], bound: readonly string[]) => {
    for (const t of ts) {
      if (t.kind === 'var')
        out.push({ name: t.name, id: t.id, free: !bound.includes(t.name), binder: false });
      else terms(t.args, bound);
    }
  };
  const walk = (g: PFormula, bound: readonly string[]): void => {
    switch (g.kind) {
      case 'pred':
        terms(g.args, bound);
        break;
      case 'not':
        walk(g.f, bound);
        break;
      case 'forall':
      case 'exists':
        out.push({ name: g.v, id: g.vid, free: false, binder: true });
        walk(g.f, [...bound, g.v]);
        break;
      default:
        walk(g.l, bound);
        walk(g.r, bound);
    }
  };
  walk(f, []);
  return out;
}

export function freeVariables(f: PFormula): string[] {
  return [
    ...new Set(
      variableOccurrences(f)
        .filter((o) => o.free)
        .map((o) => o.name),
    ),
  ].sort();
}

export interface SymbolInfo {
  readonly name: string;
  readonly arity: number;
}

/**
 * The free symbols of a formula (§6.6.3): all predicate symbols, all function
 * symbols (constants are 0-ary function symbols), and all variables with a
 * free occurrence. Each list is sorted by name.
 */
export interface FreeSymbols {
  readonly predicates: readonly SymbolInfo[];
  readonly functions: readonly SymbolInfo[];
  readonly variables: readonly string[];
}

export function freeSymbols(f: PFormula): FreeSymbols {
  const preds = new Map<string, number>();
  const fns = new Map<string, number>();
  const terms = (ts: readonly Term[]) => {
    for (const t of ts)
      if (t.kind === 'fn') {
        fns.set(t.name, t.args.length);
        terms(t.args);
      }
  };
  const walk = (g: PFormula): void => {
    switch (g.kind) {
      case 'pred':
        preds.set(g.name, g.args.length);
        terms(g.args);
        break;
      case 'not':
      case 'forall':
      case 'exists':
        walk(g.f);
        break;
      default:
        walk(g.l);
        walk(g.r);
    }
  };
  walk(f);
  const list = (m: Map<string, number>) =>
    [...m].map(([name, arity]) => ({ name, arity })).sort((a, b) => a.name.localeCompare(b.name));
  return { predicates: list(preds), functions: list(fns), variables: freeVariables(f) };
}

/** All free symbol names: predicates, then functions, then variables. */
export function freeSymbolNames(f: PFormula): string[] {
  const s = freeSymbols(f);
  return [...s.predicates.map((p) => p.name), ...s.functions.map((x) => x.name), ...s.variables];
}

/** Rich-text sentence listing the free symbols by kind. */
export function freeSymbolsText(f: PFormula): string {
  const s = freeSymbols(f);
  const ar = (x: SymbolInfo) => `$${x.name}$ (arity ${x.arity})`;
  const consts = s.functions.filter((x) => x.arity === 0);
  const fns = s.functions.filter((x) => x.arity > 0);
  const parts = [
    `predicate symbols ${s.predicates.map(ar).join(', ')}`,
    ...(fns.length ? [`function symbols ${fns.map(ar).join(', ')}`] : []),
    ...(consts.length ? [`constants ${consts.map((c) => `$${c.name}$`).join(', ')}`] : []),
    s.variables.length
      ? `the variable${s.variables.length === 1 ? '' : 's'} ${s.variables.map((v) => `$${v}$`).join(', ')} (free occurrences)`
      : 'no variable (every variable occurrence is bound)',
  ];
  return parts.join('; ');
}

const termTex = (t: Term): string =>
  t.kind === 'var'
    ? t.name
    : t.args.length === 0
      ? t.name
      : `${t.name}(${t.args.map(termTex).join(', ')})`;

/**
 * TeX; with `highlightFree`, every free symbol occurrence (predicate and
 * function symbols, free variable occurrences) is underlined and bold.
 */
export function predicateTex(f: PFormula, highlightFree = false): string {
  const occ = new Map(variableOccurrences(f).map((o) => [o.id, o]));
  const mark = (name: string) => (highlightFree ? `\\underline{\\boldsymbol{${name}}}` : name);
  const tt = (t: Term): string =>
    t.kind === 'var'
      ? highlightFree && occ.get(t.id)?.free
        ? mark(t.name)
        : t.name
      : t.args.length === 0
        ? mark(t.name)
        : `${mark(t.name)}(${t.args.map(tt).join(', ')})`;
  const go = (g: PFormula, top = false): string => {
    switch (g.kind) {
      case 'pred':
        return g.args.length ? `${mark(g.name)}(${g.args.map(tt).join(', ')})` : mark(g.name);
      case 'not':
        return `\\neg ${go(g.f)}`;
      case 'forall':
        return `\\forall ${g.v}\\, ${go(g.f)}`;
      case 'exists':
        return `\\exists ${g.v}\\, ${go(g.f)}`;
      default: {
        const op = { and: '\\wedge', or: '\\vee', imp: '\\rightarrow', iff: '\\leftrightarrow' }[
          g.kind
        ];
        const s = `${go(g.l)} ${op} ${go(g.r)}`;
        return top ? s : `(${s})`;
      }
    }
  };
  void termTex;
  return go(f, true);
}
