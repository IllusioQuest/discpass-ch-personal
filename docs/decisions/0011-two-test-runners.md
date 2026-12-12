# ADR-0011: Two test entry points — plain vitest for pure code, the CLI for components

Status: accepted, 2026-09-14.

## Context

CLAUDE.md requires the kernel to be tested with plain `vitest run`, with no
Angular test harness. Angular components, however, need the CLI's
`@angular/build:unit-test` builder (TestBed, jsdom, template compilation).
Pointing one runner at everything either drags Angular into the kernel's test
path or leaves component specs untestable.

A third category appeared with the document hub: the ADR-0010 consistency gate
compares the manifest against files on disk, so it needs `node:fs` and must not
be bundled for the browser.

## Decision

- `npm run test:kernel` → plain `vitest run` with `vitest.config.ts`, which
  includes exactly `src/kernel/**`, `src/content/**` and `tools/**`. Node
  environment, no Angular, no DOM.
- `npm test` → `ng test --watch=false`, scoped by the builder's `include` to
  `src/**/*.spec.ts`, so it never picks up `tools/`. The CLI does not read
  `vitest.config.ts` (`runnerConfig` stays `false`), so the two cannot
  interfere.
- Filesystem-touching checks live in `tools/`, outside `src/`, and therefore
  outside every browser bundle and outside `tsconfig.app.json`.

Both commands are required CI steps.

## Consequences

- Kernel specs stay fast and dependency-free; a stray Angular import in the
  kernel would show up as a failure rather than silently working.
- Specs under `src/kernel` and `src/content` run twice (once per runner). They
  are pure and fast, so the duplication costs nothing and guarantees the kernel
  also compiles under the app's build pipeline.
- `tools/` is not covered by a tsconfig project, so it is transpiled but not
  type-checked; `@types/node` would fix that and needs dependency approval
  (recorded in open-questions).
