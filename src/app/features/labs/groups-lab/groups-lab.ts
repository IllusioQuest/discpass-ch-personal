import { Component, computed, signal } from '@angular/core';
import {
  classify,
  commutativity,
  directProduct,
  elementOrder,
  generated,
  neutralElement,
  operationAlgebra,
  s3,
  subgroups,
  zn,
  znStar,
  type FiniteAlgebra,
} from '@kernel/algebra';
import { MathTex } from '../../../ui/math/math';

type Kind = 'zn' | 'znstar' | 'product' | 's3' | 'custom';

@Component({
  selector: 'app-groups-lab',
  imports: [MathTex],
  templateUrl: './groups-lab.html',
})
export class GroupsLab {
  protected readonly kind = signal<Kind>('znstar');
  protected readonly n = signal(15);
  protected readonly m2 = signal(4);
  protected readonly op = signal('a + b + a*b');
  protected readonly selected = signal<number | undefined>(undefined);

  protected readonly algebra = computed<FiniteAlgebra | string>(() => {
    const n = Math.max(1, Math.min(this.kind() === 'product' ? 8 : 30, this.n()));
    switch (this.kind()) {
      case 'zn':
        return zn(n);
      case 'znstar':
        return znStar(Math.max(2, n));
      case 'product':
        return directProduct(zn(n), zn(Math.max(1, Math.min(8, this.m2()))));
      case 's3':
        return s3();
      case 'custom':
        return operationAlgebra(this.op(), Math.min(n, 16));
    }
  });

  protected readonly analysis = computed(() => {
    const g = this.algebra();
    if (typeof g === 'string') return undefined;
    const c = classify(g);
    const comm = commutativity(g);
    const e = neutralElement(g);
    const isGroup = c.kind === 'group';
    const orders = isGroup && e !== undefined ? g.labels.map((_, a) => elementOrder(g, a, e)) : [];
    const size = g.labels.length;
    const generators = orders.map((o, a) => (o === size ? a : -1)).filter((a) => a >= 0);
    const subs = isGroup && e !== undefined && size <= 30 ? subgroups(g, e) : [];
    return { g, c, comm, e, isGroup, orders, generators, subs, size };
  });

  protected readonly highlight = computed(() => {
    const a = this.analysis();
    const s = this.selected();
    if (!a || !a.isGroup || s === undefined || a.e === undefined || s >= a.size)
      return new Set<number>();
    return new Set(generated(a.g, [s], a.e));
  });

  protected readonly highlightLabels = computed(() => {
    const a = this.analysis();
    return a ? [...this.highlight()].map((i) => a.g.labels[i]).join(', ') : '';
  });

  protected failureText(): string {
    const a = this.analysis();
    if (!a || !a.c.failure) return '';
    const L = (i: number) => a.g.labels[i];
    const f = a.c.failure;
    if (f.axiom === 'associativity') {
      const [x, y, z] = f.triple;
      return `Not associative: ${L(x)} ∗ (${L(y)} ∗ ${L(z)}) = ${L(a.g.table[x][a.g.table[y][z]])}, but (${L(x)} ∗ ${L(y)}) ∗ ${L(z)} = ${L(a.g.table[a.g.table[x][y]][z])}.`;
    }
    if (f.axiom === 'neutral')
      return 'Associative, but there is no neutral element: no e satisfies e ∗ a = a ∗ e = a for all a.';
    return `A monoid with neutral element ${L(f.neutral)}, but ${L(f.element)} has no inverse — so not a group.`;
  }

  protected setKind(value: string): void {
    this.kind.set(value as Kind);
    this.selected.set(undefined);
  }

  protected setN(value: string, which: 'n' | 'm2'): void {
    const v = Number(value);
    if (Number.isInteger(v) && v > 0) (which === 'n' ? this.n : this.m2).set(v);
    this.selected.set(undefined);
  }

  protected subgroupLabel(s: readonly number[]): string {
    const a = this.analysis();
    return a ? `\\{${s.map((i) => a.g.labels[i]).join(', ')}\\}` : '';
  }
}
