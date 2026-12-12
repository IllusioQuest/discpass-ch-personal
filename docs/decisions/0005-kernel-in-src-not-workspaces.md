# ADR-0005: Kernel is a path-aliased folder in `src/`, not an npm workspace package

Status: accepted, 2026-09.

## Context

The kernel must be strictly isolated from Angular. Options: an npm-workspaces
monorepo with `packages/kernel`, an Angular CLI library project, or a plain
folder with an import boundary. The repo is a single-app CLI workspace and
re-scaffolding is forbidden; there is exactly one consumer (the app) and the
planned future backend is Django (Python), which would not consume a TS
package anyway.

## Decision

The kernel lives at `src/kernel/`, imported as `@kernel/*` via a tsconfig
path alias. Purity (no Angular/rxjs/browser imports, no dependencies) is a
rule in CLAUDE.md, enforced by review now and by a lint boundary rule once a
linter is installed. Same pattern for `src/content/` (`@content/*`).

## Consequences

- No workspace machinery, no package versioning, vitest and the Angular build
  see the code directly.
- The boundary is conventional rather than physical; the lint rule is the
  real fence — prioritize it once angular-eslint is approved.
- If a second consumer ever materializes, extraction to a real package is
  mechanical (the import alias already looks like a package name).
