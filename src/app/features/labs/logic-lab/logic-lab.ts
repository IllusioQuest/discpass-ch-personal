import { Component, computed, inject, signal } from '@angular/core';
import { prop } from '@kernel/logic';
import { Celebration } from '../../../services/celebration';
import { MathTex } from '../../../ui/math/math';

type Tab = 'analyze' | 'compare' | 'resolution';

interface ProofLine {
  readonly clause: prop.Clause;
  readonly from?: readonly [number, number];
}

function parseAll(src: string): { formulas: prop.Formula[]; error?: string } {
  const parts = src
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const formulas: prop.Formula[] = [];
  for (const p of parts) {
    const r = prop.parseFormula(p);
    if (!r.ok) return { formulas: [], error: `“${p}”: ${r.error}` };
    formulas.push(r.formula);
  }
  return { formulas };
}

/** Clause set of a formula via its canonical CNF (0-rows of the function table). */
function clausesOfFormula(f: prop.Formula): prop.Clause[] {
  const names = prop.atoms(f);
  return prop
    .assignments(names)
    .filter((a) => !prop.evaluate(f, a))
    .map((a) => prop.clause(names.map((n) => (a.get(n) ? `¬${n}` : n))));
}

@Component({
  selector: 'app-logic-lab',
  imports: [MathTex],
  templateUrl: './logic-lab.html',
})
export class LogicLab {
  protected readonly tab = signal<Tab>('analyze');
  protected readonly toTex = prop.toTex;
  protected readonly clauseTex = prop.clauseTex;
  protected readonly symbols = ['¬', '∧', '∨', '→', '↔', '(', ')'];

  // Analyze
  protected readonly source = signal('(A → B) ∧ ¬(A ∧ ¬C)');
  protected readonly parsed = computed(() => prop.parseFormula(this.source()));
  protected readonly analysis = computed(() => {
    const r = this.parsed();
    if (!r.ok) return undefined;
    const f = r.formula;
    const table = prop.truthTable([f]);
    const taut = prop.tautology(f).holds;
    const sat = prop.satisfying(f) !== undefined;
    return {
      f,
      table,
      verdict: taut ? 'a tautology' : sat ? 'satisfiable, but not a tautology' : 'unsatisfiable',
      cnf: prop.canonicalCnf(f),
      dnf: prop.canonicalDnf(f),
      isCnf: prop.asCnf(f) !== undefined,
      isDnf: prop.asDnf(f) !== undefined,
      models: table.rows.filter((row) => row.values[0]).length,
    };
  });

  // Compare
  protected readonly premises = signal('A → (B ∨ C); ¬C');
  protected readonly conclusion = signal('A → B');
  protected readonly comparison = computed(() => {
    const ps = parseAll(this.premises());
    const g = prop.parseFormula(this.conclusion());
    if (ps.error) return { error: ps.error };
    if (!g.ok) return { error: g.error };
    const entails = prop.entails(ps.formulas, g.formula);
    const conj = ps.formulas.reduce<prop.Formula | undefined>(
      (acc, f) => (acc ? { kind: 'and', l: acc, r: f } : f),
      undefined,
    );
    const eq = conj && ps.formulas.length === 1 ? prop.equivalent(conj, g.formula) : undefined;
    const back = conj ? prop.entails([g.formula], conj) : undefined;
    return { entails, eq, back, ps: ps.formulas, g: g.formula };
  });

  // Resolution
  protected readonly resPremises = signal('(A ∨ B ∨ C); A → B; B → C; C → A');
  protected readonly resGoal = signal('A ∧ B ∧ C');
  protected readonly proof = signal<readonly ProofLine[]>([]);
  protected readonly pick = signal<readonly number[]>([]);
  protected readonly candidate = signal('');
  protected readonly stepMessage = signal<{ ok: boolean; text: string } | undefined>(undefined);
  protected readonly setupError = signal<string | undefined>(undefined);
  protected readonly solution = signal<
    | { clauses: prop.Clause[]; steps: { from: [number, number]; result: number }[] }
    | undefined
    | null
  >(undefined);
  private readonly celebration = inject(Celebration);
  protected readonly done = computed(() => this.proof().some((l) => l.clause.length === 0));

  constructor() {
    this.startProof();
  }

  protected setSource(v: string): void {
    this.source.set(v);
  }

  protected startProof(): void {
    const ps = parseAll(this.resPremises());
    const goalText = this.resGoal().trim();
    if (ps.error) {
      this.setupError.set(ps.error);
      return;
    }
    const formulas = [...ps.formulas];
    if (goalText) {
      const g = prop.parseFormula(goalText);
      if (!g.ok) {
        this.setupError.set(`Goal: ${g.error}`);
        return;
      }
      formulas.push({ kind: 'not', f: g.formula });
    }
    const clauses = new Map<string, prop.Clause>();
    for (const f of formulas) {
      const direct = prop.clausesOf(f) ?? clausesOfFormula(f);
      for (const c of direct)
        if (!c.some((l) => c.includes(prop.negateLiteral(l)))) clauses.set(prop.clauseKey(c), c);
    }
    this.setupError.set(undefined);
    this.proof.set([...clauses.values()].map((clause) => ({ clause })));
    this.pick.set([]);
    this.candidate.set('');
    this.stepMessage.set(undefined);
    this.solution.set(undefined);
  }

  protected togglePick(i: number): void {
    this.pick.update((p) =>
      p.includes(i) ? p.filter((x) => x !== i) : p.length >= 2 ? [p[1], i] : [...p, i],
    );
  }

  protected addStep(event: Event): void {
    event.preventDefault();
    const [i, j] = this.pick();
    if (i === undefined || j === undefined) {
      this.stepMessage.set({ ok: false, text: 'Select two clauses first.' });
      return;
    }
    const k = prop.parseClause(this.candidate());
    if (!k) {
      this.stepMessage.set({
        ok: false,
        text: 'Could not read the clause — write it like {A, ¬B} or {} for the empty clause.',
      });
      return;
    }
    const lines = this.proof();
    const v = prop.checkResolutionStep(lines[i].clause, lines[j].clause, k);
    if (!v.holds) {
      const w = v.witness;
      const text =
        w.reason === 'no-complementary-pair'
          ? `Clauses ${i + 1} and ${j + 1} contain no complementary pair L, ¬L — they cannot be resolved.`
          : w.reason === 'two-pairs-at-once'
            ? 'You eliminated two complementary pairs in one step. A resolution step removes exactly one literal L and its negation ¬L (the result would be a tautology anyway).'
            : `That is not a resolvent of clauses ${i + 1} and ${j + 1}. Possible resolvents: ${w.expected.map((c) => '{' + c.join(', ') + '}').join(', ')}.`;
      this.stepMessage.set({ ok: false, text });
      return;
    }
    this.proof.set([...lines, { clause: k, from: [i, j] }]);
    if (k.length === 0) this.celebration.celebrate('proof', '∅ derived. Q.E.D. ∎');
    this.pick.set([]);
    this.candidate.set('');
    this.stepMessage.set({
      ok: true,
      text:
        k.length === 0
          ? 'The empty clause! The clause set is unsatisfiable — the proof is complete (Theorem 6.6).'
          : `Valid step: added clause ${lines.length + 1}.`,
    });
  }

  protected showSolution(): void {
    this.solution.set(prop.refute(this.proof().map((l) => l.clause)) ?? null);
  }

  protected rowBits(row: prop.TruthRow, atoms: readonly string[]): string[] {
    return atoms.map((a) => (row.assignment.get(a) ? '1' : '0'));
  }

  protected assignmentText(a: prop.Assignment): string {
    return [...a.entries()].map(([k, v]) => `${k} = ${v ? 1 : 0}`).join(', ');
  }
}
