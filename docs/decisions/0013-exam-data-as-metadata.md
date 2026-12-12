# ADR-0013: Past exams only as metadata, linked to VIS

Status: accepted, 2026-12-11 · amended 2026-12-12

## Context

Exams must never be committed nor any task reproduced. The VIS Community
Solutions portal is the place where students work on past exams.

## Decision

- `src/content/exams/exams.ts` stores per exam part only: points, difficulty
  stars, mode (short / prove / compute / construct), task-type ids and a gist
  of a few words written in our own phrasing.
- No exam text, numbers or figures appear on the site. Every reference links
  to the VIS portal (`vis-links.ts`); per-exam URLs are filled in by hand and
  fall back to the category page.
- The site shows aggregates (chapter shares, task-type statistics) and a
  per-task-type index of occurrences. There is deliberately **no per-exam
  breakdown page** (removed 2026-12-12): listing every part of one exam with
  points and gists comes too close to reconstructing the exam's structure.
- Integrity is tested: parts must add up to the official task and exam totals.

## Consequences

Students practise on VIS; the site tells them what to practise and where.
The classification involves judgement calls and is reviewed by the maintainer
over time.
