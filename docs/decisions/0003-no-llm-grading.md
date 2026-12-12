# ADR-0003: No LLM grading — correctness only where it is decidable

Status: accepted, 2026-09. Non-negotiable.

## Context

An LLM that confirms a broken proof as correct is worse than no tool at all:
it converts a feedback tool into a source of confidently wrong mathematics.
Discrete mathematics at this course's scale is unusually verifiable — every
object of interest is small and finite.

## Decision

No LLM ever judges a student's answer or serves as the source of a
mathematical verdict. Features are designed so student input is structured
and machine-checkable by the deterministic kernel (ADR-0001). If a feature
idea requires judging free-form prose, it is redesigned (grade structure, not
prose — e.g. proof-skeleton DAGs) or not built.

Permitted AI uses: rephrasing hints, drafting distractors or exercise
variants **for human review before publication**, authoring assistance. Never
at runtime in the student feedback loop.

## Consequences

- Zero hallucinated approvals; feedback is trustworthy by construction.
- No API keys, no per-use cost, offline operation (aligns with ADR-0001).
- Some attractive features (free-text proof feedback) are out of scope
  permanently; that is the accepted price.
