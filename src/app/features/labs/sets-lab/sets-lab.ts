import { Component, computed, signal } from '@angular/core';
import { cardinality, evaluateSetExpression, toTex } from '@kernel/sets';
import { MathTex } from '../../../ui/math/math';

@Component({
  selector: 'app-sets-lab',
  imports: [MathTex],
  templateUrl: './sets-lab.html',
})
export class SetsLab {
  protected readonly source = signal('P({∅, {∅}}) × {1}');
  protected readonly result = computed(() => evaluateSetExpression(this.source()));
  protected readonly examples = [
    '{∅} ∪ ∅',
    'P(P(P(∅)))',
    '{1, 2} × {(1, 2)}',
    '(∅ ∪ {∅}) ∩ {∅, {∅}}',
    'P({1, 2}) \\ {∅, {1}}',
    '{∅, {∅}} × ∅',
  ];
  protected readonly symbols = ['∅', '{', '}', '×', '∪', '∩', '\\', 'P(', '(', ')', ','];
  protected readonly toTex = toTex;
  protected readonly size = cardinality;
}
