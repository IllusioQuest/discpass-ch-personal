import { Component, computed, input } from '@angular/core';

interface Placed {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}

/**
 * Draws a Hasse diagram from levels and cover edges. Elements on a level are
 * ordered by the mean position of the elements they cover (barycentre
 * heuristic), which avoids most edge crossings for small posets.
 */
@Component({
  selector: 'app-hasse-diagram',
  template: `
    @let d = layout();
    <svg
      [attr.viewBox]="'0 0 ' + d.w + ' ' + d.h"
      class="mx-auto block w-full"
      [style.max-width.px]="d.w"
      role="img"
      [attr.aria-label]="ariaLabel()"
    >
      @for (e of d.edges; track $index) {
        <line
          [attr.x1]="e.x1"
          [attr.y1]="e.y1"
          [attr.x2]="e.x2"
          [attr.y2]="e.y2"
          stroke="var(--muted)"
          stroke-width="2"
        />
      }
      @for (p of d.nodes; track $index) {
        <circle
          [attr.cx]="p.x"
          [attr.cy]="p.y"
          r="17"
          fill="var(--surface)"
          stroke="var(--brand)"
          stroke-width="2"
        />
        <text
          [attr.x]="p.x"
          [attr.y]="p.y + 5"
          text-anchor="middle"
          font-size="14"
          fill="var(--ink)"
        >
          {{ p.label }}
        </text>
      }
    </svg>
  `,
})
export class HasseDiagram {
  readonly labels = input.required<readonly string[]>();
  readonly levels = input.required<readonly number[]>();
  readonly edges = input.required<readonly (readonly [number, number])[]>();

  protected readonly ariaLabel = computed(
    () =>
      `Hasse diagram. Edges: ${this.edges()
        .map(([a, b]) => `${this.labels()[a]} below ${this.labels()[b]}`)
        .join(', ')}`,
  );

  protected readonly layout = computed(() => {
    const labels = this.labels();
    const levels = this.levels();
    const edges = this.edges();
    const maxLevel = Math.max(0, ...levels);
    const rows: number[][] = Array.from({ length: maxLevel + 1 }, () => []);
    levels.forEach((lv, i) => rows[lv].push(i));
    const widest = Math.max(...rows.map((r) => r.length));
    const w = Math.max(200, widest * 72);
    const h = 50 + maxLevel * 80;
    const x = new Map<number, number>();
    rows.forEach((row, lv) => {
      const order = lv === 0 ? row : [...row].sort((a, b) => bary(a) - bary(b) || a - b);
      order.forEach((i, k) => x.set(i, ((k + 1) * w) / (order.length + 1)));
    });
    function bary(i: number): number {
      const below = edges.filter(([, b]) => b === i).map(([a]) => x.get(a) ?? 0);
      return below.length ? below.reduce((s, v) => s + v, 0) / below.length : 0;
    }
    const nodes: Placed[] = labels.map((label, i) => ({
      label,
      x: x.get(i) ?? 0,
      y: h - 25 - levels[i] * 80,
    }));
    return {
      w,
      h,
      nodes,
      edges: edges.map(([a, b]) => ({
        x1: nodes[a].x,
        y1: nodes[a].y,
        x2: nodes[b].x,
        y2: nodes[b].y,
      })),
    };
  });
}
