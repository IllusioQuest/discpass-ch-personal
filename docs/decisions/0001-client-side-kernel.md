# ADR-0001: All mathematical verification runs client-side in a pure TS kernel

Status: accepted, 2026-09.

## Context

The platform gives students instant feedback on structured mathematical work
(relation properties, Cayley-table axioms, resolution steps, finite model
checking). v1 has no backend. All objects involved are small and finite, so
every check is decidable by direct computation.

## Decision

All verdicts are computed in the browser by `src/kernel/` — pure TypeScript,
zero dependencies, no Angular/rxjs/browser imports. Checkers return
explanation objects (`Verdict<W>` with a concrete witness), never bare
booleans. Components render kernel output and never re-implement checks.

## Consequences

- Instant feedback, zero API cost, works offline, trivially cacheable.
- The kernel is testable with plain vitest and portable (a future backend
  could reuse the logic via a TS runtime if ever needed).
- Constraint: features must be designed around small finite instances; no
  unbounded search or symbolic proving belongs in scope.
- Anti-cheating/verification-on-server is a non-goal; the platform is a
  learning tool, not an assessment tool.
