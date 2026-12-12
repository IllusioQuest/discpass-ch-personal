import { Component, computed, signal } from '@angular/core';
import { createRng } from '@kernel/core';
import { MathTex } from '../../../ui/math/math';

const BITS = 10;

@Component({
  selector: 'app-countability-lab',
  imports: [MathTex],
  templateUrl: './countability-lab.html',
})
export class CountabilityLab {
  protected readonly bits = Array.from({ length: BITS }, (_, i) => i);
  protected readonly list = signal<readonly (readonly number[])[]>(this.randomList(1));
  protected readonly diagonal = computed(() =>
    this.bits.map((i) => (this.list()[i] ? 1 - this.list()[i][i] : 0)),
  );
  protected readonly added = signal(0);

  protected readonly gridSize = 8;
  protected readonly grid = Array.from({ length: 8 }, (_, a) =>
    Array.from({ length: 8 }, (__, b) => ((a + b) * (a + b + 1)) / 2 + b),
  );
  protected readonly shown = signal(15);

  protected readonly facts: readonly { set: string; countable: boolean; why: string }[] = [
    {
      set: '\\mathbb{Z},\\ \\mathbb{Q},\\ \\mathbb{N} \\times \\mathbb{N}',
      countable: true,
      why: 'Theorem 3.19, Corollaries 3.20–3.21',
    },
    {
      set: '\\{0,1\\}^*',
      countable: true,
      why: 'finite strings: list by length, then lexicographically (Theorem 3.18)',
    },
    {
      set: '\\text{finite subsets of } \\mathbb{N}',
      countable: true,
      why: 'encode as finite binary strings',
    },
    {
      set: '\\mathbb{Q}[x],\\ \\text{algebraic numbers}',
      countable: true,
      why: 'finite coefficient tuples; each polynomial has finitely many roots (Theorem 3.22)',
    },
    {
      set: '\\text{programs, computable functions}',
      countable: true,
      why: 'programs are finite strings',
    },
    {
      set: '\\{0,1\\}^\\infty \\sim \\mathcal{P}(\\mathbb{N})',
      countable: false,
      why: 'diagonalization (Theorem 3.23)',
    },
    {
      set: '\\mathbb{R},\\ \\mathbb{R} \\setminus \\mathbb{Q},\\ [0,1]',
      countable: false,
      why: 'contain a copy of {0,1}^∞ (binary expansions)',
    },
    {
      set: '\\mathbb{N}^\\mathbb{N},\\ \\{0,1\\}^\\mathbb{N}',
      countable: false,
      why: 'arbitrary infinite sequences',
    },
    {
      set: '\\text{infinite subsets of } \\mathbb{N}',
      countable: false,
      why: 'all subsets are uncountably many, the finite ones only countably many',
    },
  ];

  private randomList(seed: number): number[][] {
    const rng = createRng(seed);
    return this.bits.map(() => this.bits.map(() => (rng.chance(0.5) ? 1 : 0)));
  }

  protected shuffle(): void {
    this.list.set(this.randomList(1 + Math.floor(Math.random() * 1e9)));
    this.added.set(0);
  }

  protected addDiagonal(): void {
    const d = this.diagonal();
    this.list.update((l) => [d, ...l].slice(0, BITS));
    this.added.update((k) => k + 1);
  }

  protected flip(row: number, col: number): void {
    this.list.update((l) =>
      l.map((r, i) => (i === row ? r.map((v, j) => (j === col ? 1 - v : v)) : r)),
    );
  }
}
