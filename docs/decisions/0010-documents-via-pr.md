# ADR-0010: Course documents are published via PR, not in-site upload

Status: accepted, 2026-09.

## Context

The most important feature of the site is the list of exercise-session
slides, extended weekly by the maintainer. Two candidate workflows:

1. **In-site upload** — requires authentication, an upload API, and file
   storage: the entire backend that v1 deliberately does not have
   (ADR-0002). It would also create a second, unreviewed publication path
   for exactly the files where a mistaken upload (master solutions, an
   unreleased sheet) matters most.
2. **PR-based upload** — the file lands in `public/documents/`, a manifest
   entry describes it, squash-merge to `main` auto-deploys. Uses the
   protections the repo already has: review, CI, history, one-click revert.

## Decision

PR-based. Weekly workflow:

1. Branch, drop the PDF into `public/documents/hs26/` using the filename
   convention `YYYY-MM-DD_weekNN_topic.pdf`.
2. Add one entry to the typed manifest (`src/content/documents.ts`) — title,
   week, session date, file path. CI validates that every manifest entry
   points at an existing file and every file has an entry.
3. PR → squash-merge → the CI deploy job publishes it (ADR-0014).

Target friction: under two minutes; the GitHub web UI can do the whole flow
(upload to a new branch + open PR) without a local checkout when needed.

If the manifest step ever proves annoying, the sanctioned upgrade is a
build-time scanner that derives the manifest from the filename convention —
not an upload backend.

## Consequences

- Zero auth surface, zero storage cost, publication is reviewable and
  revertible.
- Only people with repo access can publish — correct for now (single TA);
  revisit when the Django backend (accounts) exists, at which point in-site
  upload becomes a legitimate option.
- Documents are public the moment they deploy; the PR review step is the
  last gate, and the rights policy in CLAUDE.md governs *what* may be
  uploaded.
