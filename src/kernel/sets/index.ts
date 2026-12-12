/**
 * Hereditarily finite sets with numeric atoms and ordered pairs (§3.2):
 * parse and evaluate expressions such as `P({∅, {∅}}) × {1}`.
 */
export type SetValue =
  | { readonly kind: 'atom'; readonly value: number }
  | { readonly kind: 'tuple'; readonly items: readonly SetValue[] }
  | { readonly kind: 'set'; readonly elems: readonly SetValue[] };

export function key(v: SetValue): string {
  switch (v.kind) {
    case 'atom':
      return `${v.value}`;
    case 'tuple':
      return `(${v.items.map(key).join(',')})`;
    case 'set':
      return `{${v.elems.map(key).join(',')}}`;
  }
}

export function mkSet(elems: readonly SetValue[]): SetValue {
  const unique = new Map<string, SetValue>();
  for (const e of elems) unique.set(key(e), e);
  return {
    kind: 'set',
    elems: [...unique.entries()]
      .sort(([a], [b]) => a.length - b.length || a.localeCompare(b))
      .map(([, e]) => e),
  };
}

export const EMPTY: SetValue = { kind: 'set', elems: [] };

export function toTex(v: SetValue): string {
  switch (v.kind) {
    case 'atom':
      return `${v.value}`;
    case 'tuple':
      return `(${v.items.map(toTex).join(', ')})`;
    case 'set':
      return v.elems.length === 0 ? '\\emptyset' : `\\{${v.elems.map(toTex).join(', ')}\\}`;
  }
}

function asSet(v: SetValue, what: string): readonly SetValue[] {
  if (v.kind !== 'set') throw new Error(`${what} needs a set, got ${key(v)}`);
  return v.elems;
}

export function union(a: SetValue, b: SetValue): SetValue {
  return mkSet([...asSet(a, '∪'), ...asSet(b, '∪')]);
}
export function intersect(a: SetValue, b: SetValue): SetValue {
  const kb = new Set(asSet(b, '∩').map(key));
  return mkSet(asSet(a, '∩').filter((e) => kb.has(key(e))));
}
export function minus(a: SetValue, b: SetValue): SetValue {
  const kb = new Set(asSet(b, '\\').map(key));
  return mkSet(asSet(a, '\\').filter((e) => !kb.has(key(e))));
}
export function product(a: SetValue, b: SetValue): SetValue {
  const as = asSet(a, '×');
  const bs = asSet(b, '×');
  if (as.length * bs.length > 4096) throw new Error('Result too large to list');
  return mkSet(as.flatMap((x) => bs.map((y) => ({ kind: 'tuple' as const, items: [x, y] }))));
}
export function powerSet(a: SetValue): SetValue {
  const es = asSet(a, 'P');
  if (es.length > 12) throw new Error('Power set too large to list');
  const out: SetValue[] = [];
  for (let mask = 0; mask < 2 ** es.length; mask++)
    out.push(mkSet(es.filter((_, i) => (mask >> i) & 1)));
  return mkSet(out);
}

export type SetParse = { ok: true; value: SetValue } | { ok: false; error: string };

/**
 * Grammar (left-assoc binary ops, × binds tighter than ∪ ∩ \):
 *   expr := prod (('∪'|'∩'|'\') prod)*      prod := atom ('×' atom)*
 *   atom := '∅' | number | '{' list '}' | '(' expr (',' expr)+ ')' | '(' expr ')' | 'P(' expr ')'
 */
export function evaluateSetExpression(src: string): SetParse {
  const s = src
    .replace(/\s+/g, '')
    .replace(/\\emptyset|\{\}/g, '∅')
    .replace(/\\cup|\bu\b/g, '∪')
    .replace(/\\cap/g, '∩')
    .replace(/\\times|\*/g, '×')
    .replace(/\\setminus|-/g, '\\')
    .replace(/𝒫|\\mathcal\{P\}/g, 'P');
  let i = 0;
  const err = (m: string): never => {
    throw new Error(`${m} (at position ${i + 1})`);
  };
  const atom = (): SetValue => {
    if (s[i] === '∅') {
      i++;
      return EMPTY;
    }
    if (s[i] === 'P' && s[i + 1] === '(') {
      i += 2;
      const v = expr();
      if (s[i] !== ')') err('Missing “)”');
      i++;
      return powerSet(v);
    }
    const num = /^\d+/.exec(s.slice(i));
    if (num) {
      i += num[0].length;
      return { kind: 'atom', value: Number(num[0]) };
    }
    if (s[i] === '{') {
      i++;
      const elems: SetValue[] = [];
      if (s[i] !== '}') {
        elems.push(expr());
        while (s[i] === ',') {
          i++;
          elems.push(expr());
        }
      }
      if (s[i] !== '}') err('Missing “}”');
      i++;
      return mkSet(elems);
    }
    if (s[i] === '(') {
      i++;
      const first = expr();
      if (s[i] === ',') {
        const items = [first];
        while (s[i] === ',') {
          i++;
          items.push(expr());
        }
        if (s[i] !== ')') err('Missing “)”');
        i++;
        return { kind: 'tuple', items };
      }
      if (s[i] !== ')') err('Missing “)”');
      i++;
      return first;
    }
    return err(i >= s.length ? 'Unexpected end' : `Unexpected “${s[i]}”`);
  };
  const prod = (): SetValue => {
    let v = atom();
    while (s[i] === '×') {
      i++;
      v = product(v, atom());
    }
    return v;
  };
  function expr(): SetValue {
    let v = prod();
    while (s[i] === '∪' || s[i] === '∩' || s[i] === '\\') {
      const op = s[i++];
      const w = prod();
      v = op === '∪' ? union(v, w) : op === '∩' ? intersect(v, w) : minus(v, w);
    }
    return v;
  }
  try {
    const value = expr();
    if (i < s.length) err(`Unexpected “${s[i]}”`);
    return { ok: true, value };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function cardinality(v: SetValue): number {
  return v.kind === 'set' ? v.elems.length : 1;
}
