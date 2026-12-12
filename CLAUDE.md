# discpass.ch — Operating Manual

discpass.ch is an **exam-preparation** site for the ETH Zürich course *Diskrete
Mathematik* (script: Maurer, HS24 edition; HS26 lecturer: Hofheinz), run by the
TA Dario Patt (ADR-0012). It offers exam analytics, a task-type catalogue linked
to past exams on VIS, a concept map of the script, generated drills, interactive
labs, and session materials. Platform language is English. Always follow the
script's notation (e.g. ρσ = first ρ then σ, ⟨G; ∗, ^, e⟩, ⪯, R_m(a), ρ*).

## The central principle: decidable correctness

**Build things where correctness is decidable. Never rely on an LLM to judge a
student's answer.**

Every verdict shown to a student — "this relation is transitive", "this
resolution step is invalid", "this Cayley table is not associative" — comes from
deterministic code in the kernel (`src/kernel/`), and from nowhere else.

- Checkers return **explanation objects** (the violating triple, the failing
  clause pair, the axiom that broke), never a bare boolean. The explanation is
  the pedagogy.
- AI/LLMs may only be used where they cannot corrupt mathematical truth:
  rephrasing hints, drafting distractors **for human review**, authoring
  assistance. Never as a grader, never as the source of a verdict.
- If a proposed feature requires judging free-form student text, redesign it so
  the student's input is structured and machine-checkable, or don't build it.

This principle is non-negotiable.

## Kernel purity

- `src/kernel/` is pure TypeScript: **no imports from `@angular/*`, `rxjs`, or
  any browser API**. No DOM, no `Date`, no randomness without an injected seed.
- The kernel is the only place that computes mathematical verdicts. Components
  render kernel output; they never re-implement checks.
- Kernel code is tested with plain vitest (`vitest run`), no Angular test
  harness.

## Packages and tooling — do not touch

- **Do not run `ng update`.** Do not upgrade, downgrade, or replace any
  installed package.
- Do not switch the package manager (npm), test runner (vitest), or build
  system (`@angular/build`).
- **Ask before adding any dependency**, and justify it. Bias hard toward zero
  dependencies; `src/kernel/` must remain dependency-free. Approved so far:
  KaTeX (see ADR-0007). When a dependency is added, verify its current stable
  version and API against the registry or official docs first — not from
  training data.
- Scaffold with the CLI (`ng generate component|service|...`), never
  hand-written boilerplate. The schematics emit current idioms.
- Angular v22 APIs (Signal Forms, `@Service`, zoneless details): check
  angular.dev before use rather than answering from memory.

## Browser-API isolation

The app is a static SPA; SSR and prerendering are off (ADR-0002). All
browser-only APIs (`localStorage`, `window`, `document`, `navigator`) go
through **one injectable service** that guards with
`isPlatformBrowser(inject(PLATFORM_ID))`. Components and other services must
not touch these APIs directly. One file to audit if prerendering is ever
enabled.

Student progress is persisted only through the `ProgressStore` interface
(ADR-0006), never via direct `localStorage` calls, so a remote backend can be
swapped in later.

## Content rights

- **The script never enters the repo — no exceptions.** `helper_files/` is
  local-only and gitignored; course content enters through `src/content/` as
  typed data, never as raw source files.
- **Paraphrase first** (ADR-0008): script-derived statements (definitions,
  theorems) are written as original paraphrase to avoid any copyright
  issues. Verbatim wording is allowed only in very exceptional cases where a
  paraphrase would distort the mathematics.
- Citations are always allowed and always present: every concept displays
  the script's numbering (e.g. "Definition 3.6"), kept accurate to the
  current script edition.
- Only upload/commit course documents the maintainer has the right to
  publish (own slides and materials). When in doubt, ask.
- **Past exams (`exams/`) are never committed and never reproduced** — not a
  task, not a number from a task. The site shows only metadata and links to
  the VIS exam portal (ADR-0013).
- **Exercise sheets: problem statements only.** The official sheets are
  committed in `public/sheets/hs26/` as `exercise-NN.pdf`. **Master solutions
  are never committed or published** — not as files, not as excerpts. The raw
  `exercise_sheets/` drop folder stays gitignored; CI checks file names and
  the manifest (`tools/exercise-sheets.spec.ts`).
- `ta_slides/` is a raw drop folder (gitignored); the maintainer's own
  files are copied into `public/documents/hs26/`. Another TA's slides are
  published only when the maintainer asks (e.g. a TA who took over a
  session): unchanged apart from removing lecturer photos, credited via `author` in `src/content/documents.ts`, and
  listed in LICENSE as not MIT. Official sheets in it are not published.
- Published slides contain no photos of lecturers: stickers of professors are
  replaced by our own images before publishing. Originals stay in the
  gitignored `ta_slides/`.
- The About page discloses LLM use. Keep it accurate when that changes.
- Do not invent mathematical content. The script is the single source of
  truth; where it is ambiguous, record the question in
  `docs/open-questions.md` instead of guessing.

## Repository conventions

- `main` is protected. All changes via PR; squash merge only; delete head
  branches on merge.
- Short-lived feature branches off `main`.
- CI must pass typecheck, lint, and `vitest run` on every PR (required status
  checks).
- Every non-obvious architectural decision gets a short ADR in
  `docs/decisions/`.
- Architecture reference: `docs/architecture.md`. Concept data source:
  `docs/content-inventory.md`.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Do NOT set `changeDetection: ChangeDetectionStrategy.OnPush` explicitly. `OnPush` is the default in Angular v22+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.
- The app runs zoneless (v22 default). Do not reintroduce zone.js.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.
- Math rendering must emit accessible output (KaTeX with MathML enabled).
- The site MUST be responsive and aesthetic on **all screen sizes, phones
  included** — this is a requirement, not a nice-to-have. Reading surfaces
  (document hub, Atlas) are designed mobile-first; interactive boards
  (relation matrices, Cayley tables, clock faces) must remain usable on
  touch screens with adequate touch targets, degrading to scroll/zoom
  containers where a grid cannot shrink further.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `model()` for two-way bound properties with `[(prop)]` syntax instead of pairing `input()` with `output()`
- Use `computed()` for derived state
- Use `linkedSignal()` for state derived from multiple reactive sources that must stay synchronized
- Prefer inline templates for small components
- Prefer Signal Forms (`@angular/forms/signals`) for new forms. They are stable in Angular v22+ and provide signal-based state, type-safe field access, and schema-based validation
- When not using Signal Forms, prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state — e.g. deriving `isTransitive` and its
  witness from a relation signal is the canonical pattern here
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Prefer the `@Service` decorator over `@Injectable({providedIn: 'root'})` for new singleton services (Angular v22+)
- Use the `inject()` function instead of constructor injection
