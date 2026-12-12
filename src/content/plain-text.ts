/**
 * `$…$` rich text to plain Unicode text, for places that cannot render math:
 * the browser tab title, meta descriptions, link previews. Covers the TeX the
 * site's titles and blurbs actually use; anything unknown loses its backslash.
 */
const SYMBOL: Readonly<Record<string, string>> = {
  alpha: 'α',
  beta: 'β',
  theta: 'θ',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  psi: 'ψ',
  equiv: '≡',
  neg: '¬',
  emptyset: '∅',
  in: '∈',
  notin: '∉',
  to: '→',
  rightarrow: '→',
  mapsto: '↦',
  Rightarrow: '⇒',
  leftrightarrow: '↔',
  iff: '⟺',
  models: '⊨',
  vdash: '⊢',
  exists: '∃',
  forall: '∀',
  vee: '∨',
  wedge: '∧',
  neq: '≠',
  mid: '|',
  dots: '…',
  ast: '∗',
  star: '⋆',
  cdot: '·',
  times: '×',
  circ: '∘',
  cup: '∪',
  cap: '∩',
  subseteq: '⊆',
  setminus: '∖',
  preceq: '⪯',
  prec: '≺',
  le: '≤',
  ge: '≥',
  langle: '⟨',
  rangle: '⟩',
  oplus: '⊕',
  odot: '⊙',
  top: '⊤',
  bot: '⊥',
  infty: '∞',
  heartsuit: '♡',
  prod: '∏',
  sum: '∑',
  gcd: 'gcd',
  min: 'min',
  deg: 'deg',
  bmod: 'mod',
  quad: ' ',
  qquad: ' ',
};
const BLACKBOARD: Readonly<Record<string, string>> = {
  N: 'ℕ',
  Z: 'ℤ',
  Q: 'ℚ',
  R: 'ℝ',
  C: 'ℂ',
  F: '𝔽',
};

function texToText(tex: string): string {
  return tex
    .replace(/\\mathbb\{(\w)\}/g, (_, c: string) => BLACKBOARD[c] ?? c)
    .replace(/\\(?:widehat|hat)\{([^{}]*)\}/g, '$1̂')
    .replace(/\\widetilde\{([^{}]*)\}/g, '$1̃')
    .replace(/\\(?:mathcal|mathrm|text|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
    .replace(/\\([a-zA-Z]+)/g, (m, name: string) => SYMBOL[name] ?? name)
    .replace(/\\[,;!: ]/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/⟨ /g, '⟨')
    .replace(/ ⟩/g, '⟩')
    .trim();
}

/** Rich text (`$…$` math inside prose) as plain text. */
export function plainText(rich: string): string {
  return rich
    .split(/(\$[^$]*\$)/g)
    .map((part) =>
      part.startsWith('$') && part.endsWith('$') ? texToText(part.slice(1, -1)) : part,
    )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
