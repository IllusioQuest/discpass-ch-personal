# ADR-0006: Progress persists behind a `ProgressStore` interface; v1 impl is localStorage

Status: accepted, 2026-09.

## Context

v1 has no accounts and no backend; progress lives in the browser. A Django
REST API + Postgres arrives later for accounts, attempt logs, and a TA
dashboard. The client must not accumulate assumptions that block that swap.

## Decision

All persistence goes through an injected `ProgressStore` interface with an
**async** API (even though localStorage is sync), namespaced and versioned
keys, and attempt records carrying timestamps from day one. v1 binds
`LocalStorageProgressStore`, which reaches the browser only via the single
`PlatformService` (ADR-0002). No feature code calls `localStorage` directly.

## Consequences

- The remote implementation is a provider swap plus a migration/sync path,
  not a refactor.
- Attempt history recorded locally from the start means the future TA
  dashboard has data the moment sync exists.
- Progress is per-browser until then; students clearing site data lose it —
  acceptable and documented in the UI.
