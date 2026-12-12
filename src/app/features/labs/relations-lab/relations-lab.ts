import { Component, computed, signal } from '@angular/core';
import * as R from '@kernel/relations';
import { MathTex } from '../../../ui/math/math';

type PropName = 'reflexive' | 'irreflexive' | 'symmetric' | 'antisymmetric' | 'transitive';
type Derived = 'inverse' | 'square' | 'cube' | 'closure';

interface Preset {
  readonly name: string;
  readonly labels: readonly string[];
  readonly build: (labels: readonly string[]) => R.Matrix;
}

const nums = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}`);

@Component({
  selector: 'app-relations-lab',
  imports: [MathTex],
  templateUrl: './relations-lab.html',
})
export class RelationsLab {
  protected readonly labels = signal<readonly string[]>(nums(4));
  protected readonly matrix = signal<R.Matrix>(
    R.fromPairs(4, [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 3],
    ]),
  );
  protected readonly focus = signal<PropName | undefined>(undefined);
  protected readonly derived = signal<Derived>('closure');

  protected readonly presets: readonly Preset[] = [
    {
      name: 'Divisibility on {1,…,6}',
      labels: nums(6),
      build: (l) => R.divisibility(l.map(Number)),
    },
    {
      name: 'Divisibility on {2,3,4,6,12}',
      labels: ['2', '3', '4', '6', '12'],
      build: (l) => R.divisibility(l.map(Number)),
    },
    {
      name: '≤ on {1,…,4}',
      labels: nums(4),
      build: (l) => l.map((_, a) => l.map((__, b) => a <= b)),
    },
    {
      name: '≡₂ on {1,…,5}',
      labels: nums(5),
      build: (l) => l.map((a) => l.map((b) => (Number(a) - Number(b)) % 2 === 0)),
    },
    { name: 'Identity on {1,2,3}', labels: nums(3), build: (l) => R.identity(l.length) },
    { name: 'Empty relation on {1,2,3}', labels: nums(3), build: (l) => R.empty(l.length) },
    {
      name: 'A cycle on {1,…,4}',
      labels: nums(4),
      build: () =>
        R.fromPairs(4, [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
        ]),
    },
  ];

  protected readonly n = computed(() => this.labels().length);
  protected readonly props = computed(() => R.properties(this.matrix()));
  protected readonly pairs = computed(() => R.toPairs(this.matrix()));

  protected readonly propList = computed(() => {
    const p = this.props();
    const L = (i: number) => this.labels()[i];
    const rows: { name: PropName; holds: boolean; why: string }[] = [
      {
        name: 'reflexive',
        holds: p.reflexive.holds,
        why: p.reflexive.holds
          ? 'every element is related to itself'
          : `(${L(p.reflexive.witness)}, ${L(p.reflexive.witness)}) is missing`,
      },
      {
        name: 'irreflexive',
        holds: p.irreflexive.holds,
        why: p.irreflexive.holds
          ? 'no element is related to itself'
          : `(${L(p.irreflexive.witness)}, ${L(p.irreflexive.witness)}) is present`,
      },
      {
        name: 'symmetric',
        holds: p.symmetric.holds,
        why: p.symmetric.holds
          ? 'every pair has its mirror image'
          : `(${L(p.symmetric.witness[0])}, ${L(p.symmetric.witness[1])}) is present, (${L(p.symmetric.witness[1])}, ${L(p.symmetric.witness[0])}) is not`,
      },
      {
        name: 'antisymmetric',
        holds: p.antisymmetric.holds,
        why: p.antisymmetric.holds
          ? 'no two distinct elements are related in both directions'
          : `both (${L(p.antisymmetric.witness[0])}, ${L(p.antisymmetric.witness[1])}) and (${L(p.antisymmetric.witness[1])}, ${L(p.antisymmetric.witness[0])}) are present`,
      },
      {
        name: 'transitive',
        holds: p.transitive.holds,
        why: p.transitive.holds
          ? 'every path a → b → c has the shortcut a → c'
          : `(${L(p.transitive.witness[0])}, ${L(p.transitive.witness[1])}) and (${L(p.transitive.witness[1])}, ${L(p.transitive.witness[2])}) are present, but (${L(p.transitive.witness[0])}, ${L(p.transitive.witness[2])}) is not`,
      },
    ];
    return rows;
  });

  /** Cells to highlight for the focused property's counterexample. */
  protected readonly witnessCells = computed(() => {
    const p = this.props();
    const f = this.focus();
    const cells = new Set<string>();
    const k = (a: number, b: number) => `${a},${b}`;
    if (f === 'reflexive' && !p.reflexive.holds)
      cells.add(k(p.reflexive.witness, p.reflexive.witness));
    if (f === 'irreflexive' && !p.irreflexive.holds)
      cells.add(k(p.irreflexive.witness, p.irreflexive.witness));
    if (f === 'symmetric' && !p.symmetric.holds) {
      const [a, b] = p.symmetric.witness;
      cells.add(k(a, b));
      cells.add(k(b, a));
    }
    if (f === 'antisymmetric' && !p.antisymmetric.holds) {
      const [a, b] = p.antisymmetric.witness;
      cells.add(k(a, b));
      cells.add(k(b, a));
    }
    if (f === 'transitive' && !p.transitive.holds) {
      const [a, b, c] = p.transitive.witness;
      cells.add(k(a, b));
      cells.add(k(b, c));
      cells.add(k(a, c));
    }
    return cells;
  });

  protected readonly derivedMatrix = computed(() => {
    const m = this.matrix();
    switch (this.derived()) {
      case 'inverse':
        return R.inverse(m);
      case 'square':
        return R.power(m, 2);
      case 'cube':
        return R.power(m, 3);
      case 'closure':
        return R.transitiveClosure(m);
    }
  });
  protected readonly derivedTex = computed(
    () =>
      ({ inverse: '\\widehat{\\rho}', square: '\\rho^2', cube: '\\rho^3', closure: '\\rho^*' })[
        this.derived()
      ],
  );

  protected readonly classes = computed(() =>
    this.props().equivalence
      ? R.classes(this.matrix()).map((c) => c.map((i) => this.labels()[i]))
      : [],
  );

  protected readonly hasse = computed(() => {
    if (!this.props().partialOrder) return undefined;
    const m = this.matrix();
    const levels = R.hasseLevels(m);
    const maxLevel = Math.max(...levels);
    const byLevel = new Map<number, number[]>();
    levels.forEach((lv, i) => byLevel.set(lv, [...(byLevel.get(lv) ?? []), i]));
    const W = 320;
    const H = 60 + maxLevel * 70;
    const pos = levels.map((lv, i) => {
      const row = byLevel.get(lv) as number[];
      const idx = row.indexOf(i);
      return { x: ((idx + 1) * W) / (row.length + 1), y: H - 30 - lv * 70 };
    });
    const edges = R.covers(m).map(([a, b]) => ({
      x1: pos[a].x,
      y1: pos[a].y,
      x2: pos[b].x,
      y2: pos[b].y,
    }));
    const L = (xs: readonly number[]) => xs.map((i) => this.labels()[i]);
    const least = R.least(m);
    const greatest = R.greatest(m);
    const lat = R.lattice(m);
    return {
      W,
      H,
      pos,
      edges,
      minimal: L(R.minimal(m)),
      maximal: L(R.maximal(m)),
      least: least === undefined ? undefined : this.labels()[least],
      greatest: greatest === undefined ? undefined : this.labels()[greatest],
      lattice: lat.holds ? undefined : { pair: L(lat.witness.pair), missing: lat.witness.missing },
      total: this.props().totalOrder,
      incomparable: this.props().incomparable
        ? L(this.props().incomparable as readonly number[])
        : undefined,
    };
  });

  protected toggle(a: number, b: number): void {
    this.matrix.update((m) => m.map((row, i) => row.map((v, j) => (i === a && j === b ? !v : v))));
  }

  protected setSize(n: number): void {
    this.labels.set(nums(n));
    this.matrix.set(R.empty(n));
    this.focus.set(undefined);
  }

  protected applyPreset(index: number): void {
    const p = this.presets[index];
    if (!p) return;
    this.labels.set(p.labels);
    this.matrix.set(p.build(p.labels));
    this.focus.set(undefined);
  }

  protected closeUnder(kind: 'reflexive' | 'symmetric' | 'transitive'): void {
    const m = this.matrix();
    this.matrix.set(
      kind === 'reflexive'
        ? R.union(m, R.identity(m.length))
        : kind === 'symmetric'
          ? R.union(m, R.inverse(m))
          : R.transitiveClosure(m),
    );
  }

  protected pairsTex(m: R.Matrix): string {
    const ps = R.toPairs(m);
    return ps.length === 0
      ? '\\emptyset'
      : `\\{${ps.map(([a, b]) => `(${this.labels()[a]},${this.labels()[b]})`).join(', ')}\\}`;
  }
}
