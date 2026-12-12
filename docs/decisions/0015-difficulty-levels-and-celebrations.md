# ADR-0015: Three difficulty levels, clause-first resolution tasks, celebrations

Status: accepted, 2026-12-12

## Context

Generated tasks had four levels (very easy, easy, exam level, hard). The
maintainer found "easy" and "very easy" too close together, and resolution
tasks at exam level harder than real exam tasks, which mostly give a
formula already (almost) in CNF over three atoms with about five clauses.
The site also felt impersonal.

## Decision

- Every generator offers exactly three levels, labelled **Easy**,
  **Exam level**, **Impossible**. The ids stay `very-easy`, `medium`, `hard`
  so that existing links keep working; `easy` was removed (an old `?level=easy`
  link falls back to exam level).
- Resolution tasks are built **clause-first**: the kernel draws a minimally
  unsatisfiable clause set of the level's size (Easy: ≤ 3 atoms, 3–4 clauses,
  2–3 steps; Exam level: 3 atoms, 5–6 clauses, 3–5 steps; Impossible:
  4 atoms, 7–9 clauses, 6–10 steps, built by clause splitting) and only then
  presents it as a CNF formula, a set of formulas, a consequence or a
  tautology, with at most a few light rewrites (→, ¬(A ∧ B)). Converting to
  clause form stays quick at every level; the derivation of ∅ is the point.
- Celebrations (emoji bursts, streak messages, a 404 joke, a Konami-code
  easter egg) are purely decorative app-layer code (`Celebration` service).
  They fire only on kernel verdicts (drills, the resolution lab) or on an
  explicit self-report ("I solved it") — never on a judgement of free text.
  They respect `prefers-reduced-motion`, and captions go to a polite live region.

- Memes (`src/content/memes.ts`) are original text in well-known formats,
  drawn with emoji and CSS — no third-party meme images. Their maths is
  tested like any other content (KaTeX renders, arithmetic checks).
- Materials show a drawn cover per week (topic symbol, chapter colour)
  instead of slide screenshots: title slides look alike, and the richest
  pages contain contact details and a group QR code.

## Consequences

Levels are easier to tell apart, and the exam level matches the exam. The
kernel tests check that the resolution levels are separated by the number
of resolution steps.
