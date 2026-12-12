import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CONCEPT_BY_ID } from '@content/course';
import type { Concept } from '@content/course/model';
import { DIMS, layoutLanes } from '../graph-layout';

export type NodeState = 'selected' | 'ancestor' | 'descendant' | 'dim' | 'normal';

const KIND: Record<Concept['kind'], { short: string; name: string }> = {
  definition: { short: 'D', name: 'Definition' },
  theorem: { short: 'T', name: 'Theorem' },
  lemma: { short: 'L', name: 'Lemma' },
  corollary: { short: 'C', name: 'Corollary' },
};

/**
 * A chapter as a dependency graph: sections are lanes, columns are
 * dependency depth, so the script reads left to right from foundations to
 * results. Nodes are buttons; selecting one lights up what it needs and
 * what needs it.
 */
@Component({
  selector: 'app-concept-graph',
  templateUrl: './concept-graph.html',
  styleUrl: './concept-graph.css',
})
export class ConceptGraph {
  readonly concepts = input.required<readonly Concept[]>();
  readonly lanes = input.required<readonly { readonly id: string; readonly title: string }[]>();
  readonly chapterLabel = input.required<string>();
  readonly stateOf = input.required<(id: string) => NodeState>();
  readonly heatOf = input.required<(c: Concept) => number>();
  readonly pick = output<string | undefined>();

  /** The selected concept, kept in view inside the scroll box. */
  readonly selectedId = input<string>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterRenderEffect(() => {
      const id = this.selectedId();
      if (!id) return;
      const box = this.host.nativeElement.querySelector<HTMLElement>('.graph-scroll');
      const node = this.host.nativeElement.querySelector<HTMLElement>(`[data-id="${id}"]`);
      if (!box || !node) return;
      // Scroll the box only (never the page), centring the node if it is out of view.
      const left = node.offsetLeft - box.clientWidth / 2 + node.offsetWidth / 2;
      const top = node.offsetTop - box.clientHeight / 2 + node.offsetHeight / 2;
      const outX =
        node.offsetLeft < box.scrollLeft ||
        node.offsetLeft + node.offsetWidth > box.scrollLeft + box.clientWidth;
      const outY =
        node.offsetTop < box.scrollTop ||
        node.offsetTop + node.offsetHeight > box.scrollTop + box.clientHeight;
      if (outX || outY)
        box.scrollTo({ left: outX ? left : box.scrollLeft, top: outY ? top : box.scrollTop });
    });
  }

  protected readonly dims = DIMS;
  protected readonly hovered = signal<string | undefined>(undefined);

  protected readonly layout = computed(() =>
    layoutLanes(
      this.concepts().map((c) => ({ id: c.id, lane: c.topic, deps: c.deps })),
      this.lanes().map((l) => l.id),
    ),
  );
  protected readonly laneTitle = computed(() => new Map(this.lanes().map((l) => [l.id, l.title])));

  protected readonly nodes = computed(() => {
    const state = this.stateOf();
    const heat = this.heatOf();
    return this.layout().nodes.map((p) => {
      const c = CONCEPT_BY_ID.get(p.id) as Concept;
      return { ...p, c, state: state(p.id), heat: heat(c), short: KIND[c.kind].short };
    });
  });

  /** An edge lights up if it lies on a path into or out of the selection. */
  protected readonly edges = computed(() => {
    const state = this.stateOf();
    return this.layout().edges.map((e) => {
      const a = state(e.from);
      const b = state(e.to);
      const lit =
        (a === 'ancestor' && (b === 'ancestor' || b === 'selected')) ||
        ((a === 'selected' || a === 'descendant') && b === 'descendant');
      const any = a !== 'normal' || b !== 'normal';
      return { ...e, mode: lit ? (b === 'descendant' ? 'out' : 'in') : any ? 'dim' : 'normal' };
    });
  });

  /** The text of the peek bar: the hovered concept, else a hint. */
  protected readonly peek = computed(() => {
    const id = this.hovered();
    const c = id ? CONCEPT_BY_ID.get(id) : undefined;
    return c ? `${c.citation} · ${c.label}` : undefined;
  });

  protected nodeLabel(c: Concept, heat: number): string {
    return `${KIND[c.kind].name} ${c.number}: ${c.label}. Exam weight ${heat} of 3.`;
  }
}
