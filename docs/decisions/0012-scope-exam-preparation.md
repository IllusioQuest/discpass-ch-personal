# ADR-0012: Scope change — exam preparation first

Status: accepted, 2026-12-11

## Context

The study phase starts one week from now. The maintainer redefined the site's
goal: the best possible exam-preparation tool for Diskrete Mathematik, with the
essentials (exam analytics, task-type catalogue with exam references, a concept
graph of the whole course) plus tools that build intuition.

## Decision

- Keep the existing stack (Angular 22, Tailwind, KaTeX, vitest) — it was sound
  and rebuilding would have cost days.
- Replace the semester roadmap (M0–M5) with a complete exam-prep release:
  analytics, task types, topic pages, concept map, drills, eight labs,
  materials, transparency page.
- The decidable-correctness principle (ADR-0003) stays: drills and labs only
  accept structured answers checked by the kernel.

## Consequences

The weekly document hub becomes one page ("Materials"). Progress tracking is
self-assessment per task type, stored via `ProgressStore` (ADR-0006).
