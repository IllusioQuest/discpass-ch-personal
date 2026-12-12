# discpass.ch

Exam-preparation site for **Diskrete Mathematik** at ETH Zürich, run by Dario
Patt (TA). Built from a part-by-part classification of all past exams
(HS17 – FS26) and the full lecture notes. Every verdict a student sees is
computed by deterministic, tested code — never by an LLM.

The project is open source and contributions are welcome — see
[Contributing](#contributing). Read [`CLAUDE.md`](CLAUDE.md) before
contributing: it is the operating manual.
Decisions live in [`docs/decisions/`](docs/decisions), open items in
[`docs/open-questions.md`](docs/open-questions.md).

## What is on the site

| Route | What it is |
|---|---|
| `/exams` | Exam analytics: points per chapter, chapter mix per exam, Maurer vs. Hofheinz, task types ranked by points, heat map, all exams |
| `/tasks`, `/tasks/:id` | 50 recurring task types: recipe, pitfalls, script results, every past occurrence ("HS25 T2b") → VIS; self-rating |
| `/map` | Concept map of all 262 numbered definitions/results: a dependency graph per chapter (sections as lanes, prerequisites to the left), a list view, and exam weight |
| `/topics`, `/topics/:id` | One page per script section: exam occurrences, concepts, slides, sheets, labs |
| `/practice` | 13 generators of full exam-style tasks with computed worked solutions (not graded), and 19 drills of short questions checked by the kernel |
| `/practice/tasks/:id?seed=` | One generated task, reproducible from its seed |
| `/labs/:id` | Sets, relations, countability, number theory, groups, fields/codes, propositional logic (incl. resolution builder), predicate logic |
| `/materials` | Useful links, session slides and HS26 exercise sheets (problem statements only) |
| `/about` | Responsibility, disclaimer, AI-use transparency, open source & contributing, sources, privacy |

## Contributing

Issues and pull requests are welcome: mistakes in statements or solutions,
bugs, layout problems on some device, new drills, task generators or labs.

1. Fork, branch off `main`, and run `npm ci`.
2. `npm start` serves the site on http://localhost:4200.
3. Before opening a PR: `npx tsc --noEmit -p tsconfig.app.json`,
   `npx vitest run`, `npx ng test --watch=false` and `npx prettier --check src`.
   CI runs the same checks.

House rules (details in [`CLAUDE.md`](CLAUDE.md)):

- Every verdict and every generated solution comes from the pure kernel
  (`src/kernel/`), with tests. No LLM ever judges an answer.
- No past exam tasks, no lecture-notes text, no exercise sheets in the
  repository. Script statements are paraphrased and cite the script's
  numbering; follow the script's notation.
- No new dependencies without discussion.

## License

[MIT](LICENSE), including the session slides and handouts in
`public/documents/`. Not covered: the official exercise sheets in
`public/sheets/` and the original course content (the script), which belong to
the course team, and the week-12 slides by Diego Strebel.

## Content rules (short version)

- **Never commit** `exams/`, `script/`, `exercise_sheets/` or `ta_slides/` —
  all gitignored. Master solutions are never committed. Exams appear on the site only as
  metadata (points, task types, own-words gists) and links to the VIS portal.
- Exam classification: `src/content/exams/exams.ts` (tests check every point
  total against the official cover pages). Task types and recipes:
  `src/content/exams/task-types.ts`.
- VIS deep links: paste per-exam URLs into
  `src/content/exams/vis-links.ts` (needs an ETH login to look them up);
  until then links fall back to the Diskrete Mathematik category page.

## Publishing slides

1. Add the file to `public/documents/hs26/` as `YYYY-MM-DD_weekNN_topic.pdf`.
2. Add one entry to `COURSE_DOCUMENTS` in `src/content/documents.ts`.
3. Tests check manifest ↔ files in both directions.

Exercise sheets: add the problem sheet as `public/sheets/hs26/exercise-NN.pdf`
and an entry to `EXERCISE_SHEETS` in the same file. Master solutions are never
committed; CI rejects any other file in that folder.

## Development

```bash
npm install
npm start            # dev server on http://localhost:4200
npm run build        # production build (also the typecheck gate)
npm run test:kernel  # plain vitest: kernel, content invariants, manifest gate
npm test             # Angular tests, incl. a smoke test rendering every route
npm run format
```

Layout: `src/kernel/` (pure TS, zero dependencies: number theory, algebra,
relations, logic, sets, drill generators) · `src/content/` (typed course and
exam data, analytics) · `src/app/` (shell, services, ui, lazy features).

## Hosting and deployment

Static SPA on **Cloudflare Workers with static assets** (free; ADR-0014),
served at https://discpass.ch. Configuration: `wrangler.jsonc`.

**Every merge into `main` of `discrete-math-support/discpass-ch` deploys
automatically** (`deploy` job in `.github/workflows/ci.yml`, after all checks
pass). It needs two secrets in the repository's `production` environment:
`CLOUDFLARE_API_TOKEN` (account-owned token limited to the Worker `discpass`)
and `CLOUDFLARE_ACCOUNT_ID`. The domain `discpass.ch` is attached to the
Worker once and is not touched by deploys (ADR-0014).

Manual deploy (emergencies), with credentials in
`~/.config/discpass/cloudflare.env` (never in the repo):

```bash
npm run deploy                    # checks sheets, builds, uploads
node tools/deploy.mjs --dry-run   # validate config and files, upload nothing
```
