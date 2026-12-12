# ADR-0009: Platform language is English

Status: accepted, 2026-09.

## Context

The lecture is held in German; the script's body, all numbered definitions,
and the standard terminology are English (with German terms in script
footnotes). A bilingual site would double content authoring and complicate
the concept model.

## Decision

The platform — UI, concept statements, challenges — is English, matching the
script's terminology that students must command anyway. German equivalents of
key terms may be added as glossary metadata on concepts later (nice-to-have,
not v1).

## Consequences

- One content model, no translation drift, terminology consistent with the
  script and exam.
- German-language UI is a possible later addition via Angular i18n, but
  mathematical content stays English.
