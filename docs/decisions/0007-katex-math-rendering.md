# ADR-0007: KaTeX for math rendering

Status: accepted, 2026-09. Dependency approved by maintainer (2026-09-13);
not yet installed.

## Context

The site renders the script's notation (quantifiers, ⊨/⊢, algebraic
structures, F[x]/(m(x))) throughout. Candidates: KaTeX (fast, synchronous,
subset of LaTeX), MathJax (fuller LaTeX, heavier and slower), hand-rolled
HTML/Unicode (unmaintainable at this notation density).

## Decision

KaTeX. Current stable at decision time: **0.18.7** (verified against the npm
registry 2026-09-13 — re-verify version and API at install time). Integration
rules:

- Lazy-loaded; kept out of the initial bundle (500 kB budget in
  `angular.json`).
- One `MathRenderer` service/directive is the only place calling KaTeX.
- MathML output enabled for screen-reader accessibility (WCAG AA).
- All LaTeX is authored in-repo; no user-supplied LaTeX in v1, `trust` stays
  disabled, `throwOnError: false` so a content typo degrades instead of
  crashing.

## Consequences

- Fast synchronous rendering suits signal-driven recomputation.
- KaTeX's LaTeX subset is a constraint on content authoring; sufficient for
  this script's notation.
- Font assets ship with the app (self-hosted, no CDN dependency).
