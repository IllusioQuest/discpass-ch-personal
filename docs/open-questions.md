# Open Questions & Recorded Assumptions

Status: 2026-09-14. Items move out of here when answered (into an ADR or the
relevant doc).

## Exam-prep release (2026-12-11) — needs the maintainer

A. **VIS deep links.** Per-exam URLs on exams.vis.ethz.ch need an ETH login to
   look up. Paste them into `src/content/exams/vis-links.ts`; until then all
   links open the Diskrete Mathematik category page.
B. **Review the exam classification** (`src/content/exams/exams.ts`) and the
   task-type recipes. Point totals are machine-checked; task types and gists
   are judgement calls.
C. **Script edition.** The site cites the HS24 edition (DM24). If HS26 uses a
   renumbered edition, the concept numbers must be updated.
D. **Week 12/13 slides.** Week 12 in `ta_slides/` is Diego Strebel's deck, not
   published. Week 13 slides are missing. Add your own when ready.
E. **Exercise-sheet publication.** Sheets 1–13 are deployed (not committed);
   master solutions are never published (the deploy script refuses them).
   Confirm the course team is fine with the sheets being publicly reachable
   (they are marked noindex).
G. **Photos of lecturers in slides.** Some session slides contain pictures or
   memes of the professor. Decide per deck whether to publish, crop, or ask
   first (see the hosting/launch notes).
F. **Exam date / format HS26.** Your slides say 3 h with 3 double-sided A4
   pages of notes; the HS25 cover says six A4 pages. A countdown could be added
   once the date is fixed.

## Needs an answer from the maintainer (pre-December items)

1. **Missing brief sections.** The project brief jumps §2→§5 and §7→§9;
   §3, §4, and §8 were never provided. Confirm nothing from the missing
   sections is lost (e.g. hosting constraints, contributor policy, naming).
2. **angular-eslint.** Not yet approved. Without it the required "lint" CI
   gate and the mechanical kernel-purity boundary (ADR-0005) are blocked.
   The CI workflow exists and passes without it (build + both test runners +
   `prettier --check`); the lint step is a marked TODO in
   `.github/workflows/ci.yml`. Still the highest-value open dependency
   question.
3. **HS26 lecture schedule.** The roadmap's chapter pacing is extrapolated
   from the HS24 script's proportions. Provide the actual HS26
   lecture/exercise calendar to pin milestone dates.
4. **Script edition.** Is a HS26 edition of the script expected, and could
   numbering shift? Inventory and `scriptRef` metadata are keyed to DM24.
5. **Document hub scope.** Which materials may be published? Assumed: your
   own exercise-session slides and notes — yes; official exercise sheets,
   master solutions, lecture slides — check before publishing (chairs are
   usually strict about master solutions).
6. **Numbered examples (216 in the script).** Should the Atlas mirror the
   script's examples per concept (paraphrased)? Proposed: selectively, where
   an example is load-bearing (e.g. a non-example of transitivity), not
   exhaustively.
7. **Cloudflare Pages / DNS.** Assumed you own discpass.ch and a Cloudflare
   account. The repo side is done — build command `npm run build`, output
   `dist/discpass-ch/browser`, SPA fallback in `public/_redirects`, headers in
   `public/_headers` (README, Deployment). Creating the Pages project and
   pointing DNS at it needs your credentials.
8. **Branch protection.** Requires repo-admin action on GitHub: protect
   `main`, require the `Typecheck, test, format` check from
   `.github/workflows/ci.yml`, squash-only merges, delete head branches. The
   workflow now exists; only the protection settings are outstanding.
9. **`@types/node`.** `tools/` (the ADR-0010 manifest gate) uses `node:fs`,
   so it runs but is not type-checked. Adding `@types/node` as a devDependency
   would close that; it needs the usual dependency approval. Low urgency —
   one small file.
10. **Privacy/analytics.** Assumed: no analytics, no tracking, no cookies
    beyond localStorage in v1. Confirm — relevant later for the TA dashboard,
    which will need an honest privacy note once attempt logs sync to a
    server.

## Ambiguities in the script (do not guess — resolve when authoring)

- **Chapter 2 vs. chapter 6 duplicates.** Equivalence, consequence,
  tautology, satisfiability are defined twice (informally in ch. 2, generally
  in ch. 6). Modeled as `refines` edges in the inventory; confirm the Atlas
  should show both nodes rather than merging them (recommended: show both —
  the distinction *is* course content).
- **Completeness of a calculus** is discussed in §6.4.3 but (unlike
  soundness, Def 6.22) appears not to carry its own definition number.
  Verify against the script when authoring ch. 6 content.
- **Countability definitions** are packed into Definition 3.42 (three
  numbered sub-items). Decide whether the Atlas splits them into separate
  concept nodes (recommended: yes — equinumerosity, domination, countable).
- Some lemmas in starred sections (e.g. L 5.26, T 5.27) are exam-optional;
  the Atlas should carry an `optional` flag sourced from the section's star.

## Assumptions made this session

- Semester HS26 runs Sep 14 – Dec 18, 2026 (14 teaching weeks); exam session
  Jan–Feb 2027.
- Single course, single maintainer/author for v1; no multi-course
  generalization in the data model beyond stable concept ids.
- The existing `CLAUDE.md` Angular style guide was preserved and extended;
  `AGENTS.md` was reduced to a pointer at `CLAUDE.md` so the two cannot
  drift.
- `initial_prompt.md` (the project brief) was added to `.gitignore` alongside
  `helper_files/` — it is background material, not repo content.
- Angular v22 API details asserted in the style guide (Signal Forms,
  `@Service`, zoneless default) are to be verified against angular.dev at
  first use, per CLAUDE.md.
- KaTeX 0.18.7 is current as of 2026-09-13 (npm registry); re-verify at
  install.
- Documents are published via the PR workflow, not in-site upload with auth
  (decided 2026-09-14, ADR-0010); responsiveness on all screen sizes is a
  hard requirement (CLAUDE.md, accessibility section).
- Script content policy settled 2026-09-14 (ADR-0008): the script never
  enters the repo; statements are paraphrased, verbatim only in very
  exceptional cases; citations of the script's numbering are always present.
- Module portfolio changes vs. the original brief, accepted in discussion:
  added Unfolding Trainer and prober modes (functions, posets/Hasse);
  Proof Skeleton Builder moved late (authoring risk); Broken Proof Gallery
  treated as a continuous authoring pipeline seeded by §2.2.2.
- M0 implemented 2026-09-14: app shell, document hub over the typed manifest,
  `PlatformService`, `ProgressStore` (localStorage), `MathRendererService` +
  `<app-math>`, `Verdict` in `kernel/core`, CI workflow, Cloudflare Pages
  static config. KaTeX 0.18.7 re-verified against the npm registry before
  install (ADR-0007) and confirmed to emit MathML for the notation used.
- Test runners split per ADR-0011 (plain vitest for pure code, the CLI for
  components); `strictTemplates` turned on and `@kernel/*` / `@content/*`
  path aliases added to `tsconfig.json`.
- Site copy on the landing page describes the planned modules in roadmap
  order. It is marketing-free and makes no claim the kernel cannot back.
