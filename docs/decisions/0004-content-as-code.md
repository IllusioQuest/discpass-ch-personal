# ADR-0004: Course content is typed TypeScript in the repo

Status: accepted, 2026-09.

## Context

The concept graph, challenges, and document manifest need an authoring format.
Alternatives: a CMS (needs a backend we don't have), JSON/YAML files (no
compile-time checking), or TypeScript data modules.

## Decision

Content lives in `src/content/` as typed TS objects. `ConceptId` is a
string-literal union, so a dangling or typo'd dependency edge is a compile
error. A vitest suite additionally validates graph invariants (no cycles
where prohibited, no duplicate ids, all LaTeX renders). Authoring flow is the
normal PR flow — content changes get review, history, and CI like code.

## Consequences

- Maximal integrity guarantees for the concept graph at zero runtime cost.
- Contributors need a PR workflow; acceptable while authorship is one TA,
  revisit if non-technical contributors ever join.
- Content ids are stable slugs; the script's numbering (per HS24 edition) is
  carried as metadata (`scriptRef`) so a renumbered future edition is a
  metadata-only change.
