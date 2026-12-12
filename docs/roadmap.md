> **Superseded (2026-12-11) by ADR-0012.** The semester milestones below were
> replaced by a complete exam-preparation release (analytics, task types,
> concept map, topics, drills, labs, materials). Kept for history.

# Roadmap — HS 2026

Governing constraint: **each interactive module should be live roughly one
week before the lecture reaches its material.** Usage peaks twice: during the
semester (exercise sessions) and in the exam-preparation phase (Jan–Feb 2027),
so modules that ship "late" relative to lectures still earn their keep — but
early modules compound.

## Assumed lecture pacing (HS26, 14 teaching weeks from Sep 14 to Dec 18, 2026)

| Weeks | Dates (approx.) | Script |
|---|---|---|
| 1–3 | Sep 14 – Oct 2 | Ch. 1–2 (statements, proofs, first logic) |
| 4–6 | Oct 5 – Oct 23 | Ch. 3 (sets, relations, functions, countability) |
| 7–9 | Oct 26 – Nov 13 | Ch. 4 (number theory) |
| 9–12 | Nov 9 – Dec 4 | Ch. 5 (algebra, finite fields) |
| 12–14 | Nov 30 – Dec 18 | Ch. 6 (logic) |

This pacing is an **assumption** extrapolated from the HS24 script's
proportions — confirm against the actual HS26 schedule (open-questions) and
adjust milestone dates, not milestone order.

Reality check: the semester starts *now*. "One week ahead" is unrecoverable
for ch. 1–2; the plan below optimizes for being ahead from ch. 3 onward, which
is where the first interactive modules bite anyway.

## Milestones

### M0 — Foundation + Document hub (week 1, immediately) — **built 2026-09-14**

The infrastructure that everything else assumes, plus the **single most
important feature of the site**: the list of exercise-session slides.

- **Document hub (priority #1)**: manifest-driven listing of the weekly
  slides and materials committed to `public/documents/hs26/`, grouped by
  week, newest first, direct PDF links. Publishing is PR-based (ADR-0010):
  drop the file, add one manifest entry, squash-merge auto-deploys — under
  two minutes per week, doable from the GitHub web UI. CI validates
  manifest ↔ files consistency. This makes the site useful in week 1 with
  zero mathematical machinery.
- App shell: routing skeleton, layout, deploy to Cloudflare (Workers static
  assets, ADR-0014) under discpass.ch. **Responsive from day one**: the base site (shell, document
  hub, Atlas pages) must be aesthetic and fully usable on phones — students
  will open the slides list on their phone in the exercise session; treat
  phone-width as the primary viewport for M0 surfaces (CLAUDE.md,
  accessibility section).
- CI: GitHub Actions running typecheck (`ng build`), both test runners
  (ADR-0011) and `prettier --check`; lint still blocked on angular-eslint
  (open-questions). Required status checks + branch protection on `main`
  remain a repo-admin action.
- `PlatformService` and `ProgressStore` (localStorage impl) from day one —
  the isolation rules are cheap now and expensive later.
- KaTeX integration behind `MathRenderer` (lazy-loaded).

Status: everything above is implemented and deployed (Cloudflare Workers
static assets, ADR-0014) except branch protection, which needs repo-admin
rights (open-question 8). The manifest ships empty — the
first PDF lands through the weekly PR flow (README, "Publishing the week's
slides").

### M1 — Definition Atlas (weeks 1–3, ship by end of week 2)

Highest-daily-use feature; also forces the content model to exist.

- Kernel: none needed. Content: `Concept` model, chapter 2 + 3 concepts
  authored (paraphrased, per ADR-0008), graph validation tests.
- UI: concept pages with statements, prerequisite edges, derived "used by"
  edges, chapter map view (SVG DAG), search.
- Inline **unfolding** on concept pages ("to show A ⊆ B, show ∀x(x∈A → x∈B)")
  — the data that later powers the Unfolding Trainer.
- Content authoring then continues chapter-by-chapter through the semester
  (ch. 4 by week 6, ch. 5 by week 8, ch. 6 by week 11) — schedule the
  authoring, it is the real cost.

### M2 — Property Prober (weeks 2–4, ship by end of week 3 — ahead of §3.3–3.5)

- Kernel: `relations` module (property checkers with witnesses, equivalence
  classes, Hasse/cover computation, special elements).
- UI: toggleable relation matrix + directed-graph view on a small set; live
  property indicators with the violating pair/triple highlighted.
- **Construction challenges**: "build a relation that is transitive but
  neither reflexive nor symmetric", machine-verified with explanations;
  challenge set authored in content.
- Modes added incrementally within the same engine: equivalence-relation mode
  (classes as partition coloring), poset mode (Hasse diagram, identify
  minimal/maximal/least/greatest, meet/join, lattice check), function mode
  (injective/surjective/bijective on finite sets).

### M3 — Unfolding Trainer (weeks 4–6, ship by end of week 5)

- Drill mode over the Atlas's `unfolding` data: given a claim shape, pick the
  correct proof obligation(s); recursive unfolding; instant verdicts.
- Cheap to build (content + one drill component, kernel-light), attacks the
  definition-unfolding reflex directly, and its content grows with the Atlas.

### M4 — Clock Model, part 1 (weeks 6–8, ship by end of week 7 — ahead of §4.5)

- Kernel: `numbers` (egcd, inverses, CRT) and the `Zm` part of `algebra`.
- UI: ℤₘ as a clock face; addition/multiplication orbits; units highlighted,
  zero divisors made visible; side-by-side clocks (e.g. ℤ₁₂ vs ℤ₁₃) making
  "ℤₘ is a field ⇔ m prime" (T 5.23) visually obvious; CRT as coordinate
  clocks (ℤ₁₅ ≅ ℤ₃ × ℤ₅).

### M5 — Algebra Lab (weeks 8–11, ship core by end of week 9 — ahead of §5.2–5.3)

The module the site is being built for.

- Kernel: `CayleyTable` classification with witness-naming axiom checkers,
  element orders, subgroup lattice, cosets.
- UI: editable Cayley tables with live axiom verdicts (failing triple named);
  ℤ*ₘ explorer; subgroup lattice view; Lagrange as coset partition coloring;
  cyclicity and generators.
- **Clock model, part 2** (by week 10, ahead of §5.8): polynomials over 𝔽ₚ,
  F[x]/(m(x)) with the same units/zero-divisor visualization as ℤₘ — choosing
  a reducible m(x) makes zero divisors reappear; target intuition: finite
  fields exist exactly at prime-power orders (T 5.39).

### M6 — Logic Lab (weeks 10–13, ship by end of week 11 — ahead of §6.3–6.6)

- Kernel: `logic` module (propositional AST, truth tables, CNF/clauses,
  resolvent validation, finite first-order model evaluation).
- **Model Builder**: construct a small structure (universe + interpretations)
  satisfying/falsifying a given first-order formula; machine evaluates and
  explains. The ⊨-vs-⊢ and formula-vs-statement confusions are attacked here
  with paired drills grounded in §2.2.3/§2.5 and D 6.12/D 6.20.
- **Resolution Stepper**: pick clause pairs, propose resolvents, machine
  validates each step to the empty clause.

### M7 — Proof tooling (weeks 12–14 + exam phase)

- **Proof Skeleton Builder**: pattern choice (§2.6 patterns) + step-DAG
  assembly, kernel-validated ordering. Deliberately last among the big
  modules: grading is easy, authoring skeletons whose invalid orderings are
  *genuinely* invalid is the hard part — it needs the authoring experience
  accumulated in M1–M6.
- **Broken Proof Gallery**: engine is trivial (locate bad step + name the
  error from a fixed taxonomy); seed with the three false proofs of §2.2.2,
  then grow as an authoring pipeline through the semester. Runs alongside
  M3–M7 rather than as its own milestone.
- Exam-phase polish (Dec–Jan): cross-module review paths through the Atlas,
  challenge playlists per chapter.

### Later (post-v1, some need the backend)

- Spaced repetition over Atlas concepts and challenges (local data model must
  not preclude it — `ProgressStore` records attempts with timestamps from M1).
- Django REST API + Postgres: accounts, attempt sync, then the **TA dashboard**
  (per-concept first-attempt failure rates). Client-side prerequisite: all
  persistence already behind `ProgressStore`.
- Authoring aids (AI-drafted distractors for human review — within the
  decidability rules of CLAUDE.md).

## Standing weekly rhythm for the maintainer

- Publish the week's slides via the ADR-0010 PR flow (file + manifest entry).
- Author/review the next chapter's Atlas concepts and challenges.
- Add one or two Broken Proof Gallery items when grading reveals a recurring
  error pattern (the best corpus source there is).
