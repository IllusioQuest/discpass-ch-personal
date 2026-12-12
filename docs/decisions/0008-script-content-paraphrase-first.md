# ADR-0008: Script content is paraphrased; verbatim only in exceptional cases

Status: accepted, 2026-09-14 (supersedes the two earlier drafts of this ADR).

## Context

The Definition Atlas and other modules are built around the numbered
definitions and theorems of the course script (Maurer, *Diskrete
Mathematik*, ETH Zürich), which is copyrighted course material, while
discpass.ch is public and the repo is open source.

## Decision

- **The script (or excerpts of it) is never committed to the repo** —
  `helper_files/` is gitignored, and content enters only through
  `src/content/` as typed data.
- **Paraphrase is the default and is always prioritized.** Every
  definition/theorem statement on the site is an original restatement, so
  the site raises no copyright questions.
- **Verbatim wording is permitted only in very exceptional cases** — where
  any paraphrase would distort the mathematics (e.g. a definition whose
  exact formulation is itself the point). Such cases should be rare and
  deliberate.
- **Citations are always present**: every concept displays the script's
  numbering (e.g. "Definition 3.6") via `scriptRef`, kept accurate to the
  current script edition, so students can always map site content back to
  the script.

## Consequences

- Legally conservative posture for a public site; no permission process
  needed.
- Students must map paraphrases back to the script's exact wording — small
  pedagogical cost, mitigated by the ever-present `scriptRef`.
- Authoring is slower than transcription, but forcing the author to restate
  each definition doubles as quality control and naturally produces the
  `unfolding` data the Atlas and Unfolding Trainer share.
