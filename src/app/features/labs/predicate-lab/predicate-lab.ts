import { Component, computed, signal } from '@angular/core';
import { pred } from '@kernel/logic';
import { MathTex } from '../../../ui/math/math';

@Component({
  selector: 'app-predicate-lab',
  imports: [MathTex],
  templateUrl: './predicate-lab.html',
})
export class PredicateLab {
  protected readonly source = signal('Q(x) ∧ ∀x (P(f(f(y))) ∨ ∃y Q(y))');
  protected readonly parsed = computed(() => pred.parsePredicate(this.source()));
  protected readonly occurrences = computed(() => {
    const p = this.parsed();
    return p.ok ? pred.variableOccurrences(p.formula) : [];
  });
  protected readonly free = computed(() => {
    const p = this.parsed();
    return p.ok ? pred.freeVariables(p.formula) : [];
  });
  /** All free symbols (§6.6.3): predicate and function symbols, and free variables. */
  protected readonly freeSyms = computed(() => {
    const p = this.parsed();
    return p.ok ? pred.freeSymbols(p.formula) : undefined;
  });
  protected readonly constants = computed(
    () => this.freeSyms()?.functions.filter((f) => f.arity === 0) ?? [],
  );
  protected readonly functionSymbols = computed(
    () => this.freeSyms()?.functions.filter((f) => f.arity > 0) ?? [],
  );
  protected arityList(xs: readonly { name: string; arity: number }[]): string {
    return xs.map((x) => `${x.name} (arity ${x.arity})`).join(', ');
  }
  protected readonly tex = computed(() => {
    const p = this.parsed();
    return p.ok ? pred.predicateTex(p.formula, true) : '';
  });
  protected readonly symbols = ['∀', '∃', '¬', '∧', '∨', '→', '↔', '(', ')'];
  protected readonly examples = [
    '∀x P(f(x), y) ∧ ∃y Q(x, g(y))',
    '∃x (P(x, x) → ∀y P(x, y))',
    '∀z (P(x, z) → ∃x Q(x, z, y))',
    '∀x ∃y (P(x, y, z) ∧ ¬P(x, y, w))',
  ];
}
