/**
 * Custom binary operations on Z_n given as an arithmetic expression in a and b,
 * e.g. `a + b + a*b` or `2*a*b` — evaluated modulo n into an operation table.
 */
import { mod } from '../number-theory';
import type { FiniteAlgebra } from './group';

type Node =
  | { k: 'num'; v: number }
  | { k: 'var'; v: 'a' | 'b' }
  | { k: 'op'; op: string; l: Node; r: Node }
  | { k: 'neg'; e: Node };

export function parseOperation(src: string): Node | string {
  const s = src.replace(/\s+/g, '').replace(/·|×/g, '*').replace(/−/g, '-');
  let i = 0;
  const err = (m: string): never => {
    throw new Error(m);
  };
  const atom = (): Node => {
    if (s[i] === '(') {
      i++;
      const e = sum();
      if (s[i] !== ')') err('Missing “)”');
      i++;
      return e;
    }
    if (s[i] === '-') {
      i++;
      return { k: 'neg', e: atom() };
    }
    if (s[i] === 'a' || s[i] === 'b') return { k: 'var', v: s[i++] as 'a' | 'b' };
    const m = /^\d+/.exec(s.slice(i));
    if (m) {
      i += m[0].length;
      return { k: 'num', v: Number(m[0]) };
    }
    return err(i >= s.length ? 'Unexpected end' : `Unexpected “${s[i]}”`);
  };
  const pow = (): Node => {
    const base = atom();
    if (s[i] === '^') {
      i++;
      const e = atom();
      if (e.k !== 'num' || e.v > 12) err('Exponents must be small numbers');
      return { k: 'op', op: '^', l: base, r: e };
    }
    return base;
  };
  const prod = (): Node => {
    let l = pow();
    while (s[i] === '*' || s[i] === 'a' || s[i] === 'b' || s[i] === '(') {
      if (s[i] === '*') i++;
      l = { k: 'op', op: '*', l, r: pow() };
    }
    return l;
  };
  function sum(): Node {
    let l = prod();
    while (s[i] === '+' || s[i] === '-') {
      const op = s[i++];
      l = { k: 'op', op, l, r: prod() };
    }
    return l;
  }
  try {
    const n = sum();
    if (i < s.length) err(`Unexpected “${s[i]}”`);
    return n;
  } catch (e) {
    return (e as Error).message;
  }
}

function evalNode(n: Node, a: number, b: number, m: number): number {
  switch (n.k) {
    case 'num':
      return mod(n.v, m);
    case 'var':
      return n.v === 'a' ? a : b;
    case 'neg':
      return mod(-evalNode(n.e, a, b, m), m);
    case 'op': {
      const x = evalNode(n.l, a, b, m);
      const y = evalNode(n.r, a, b, m);
      if (n.op === '+') return mod(x + y, m);
      if (n.op === '-') return mod(x - y, m);
      if (n.op === '*') return mod(x * y, m);
      let r = 1;
      for (let k = 0; k < y; k++) r = mod(r * x, m);
      return r;
    }
  }
}

export function operationAlgebra(src: string, n: number): FiniteAlgebra | string {
  const node = parseOperation(src);
  if (typeof node === 'string') return node;
  return {
    name: `\\langle \\mathbb{Z}_{${n}}; \\ast \\rangle`,
    op: '\\ast',
    labels: Array.from({ length: n }, (_, i) => `${i}`),
    table: Array.from({ length: n }, (_, a) =>
      Array.from({ length: n }, (__, b) => evalNode(node, a, b, n)),
    ),
  };
}
