/**
 * The single shape every kernel check returns.
 *
 * A checker never answers with a bare boolean: when a property fails, the
 * student is owed the reason. The witness *is* the pedagogy — the pair that
 * breaks symmetry, the triple that breaks associativity, the element without
 * an inverse — and the UI renders it rather than recomputing anything.
 */
export type Verdict<W> = { readonly holds: true } | { readonly holds: false; readonly witness: W };

/** The property holds; there is nothing to show. */
export function holds<W>(): Verdict<W> {
  return { holds: true };
}

/** The property fails, and `witness` is the concrete counterexample. */
export function fails<W>(witness: W): Verdict<W> {
  return { holds: false, witness };
}

/** Narrowing helper for templates and pipelines. */
export function isFailure<W>(
  verdict: Verdict<W>,
): verdict is { readonly holds: false; readonly witness: W } {
  return !verdict.holds;
}

/**
 * First failing verdict among `verdicts`, or a holding verdict if all hold.
 * Order matters: checkers are expected to report the counterexample a student
 * would find first (lexicographic in the universe's order).
 */
export function all<W>(verdicts: Iterable<Verdict<W>>): Verdict<W> {
  for (const verdict of verdicts) {
    if (isFailure(verdict)) {
      return verdict;
    }
  }
  return holds();
}
