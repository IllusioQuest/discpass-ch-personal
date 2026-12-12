import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  ancestorsOf,
  CHAPTER_BY_N,
  CHAPTERS,
  CONCEPT_BY_ID,
  CONCEPTS,
  descendantsOf,
  TOPICS,
} from '@content/course';
import type { ChapterNumber, Concept } from '@content/course/model';
import { conceptRelevance, topicRelevance, typeStats } from '@content/exams/analytics';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { ConceptGraph, type NodeState } from './concept-graph/concept-graph';
import { RichText } from '../../ui/rich-text/rich-text';

interface GraphNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly chapter: number;
  readonly kind: Concept['kind'];
}

const COL_X = [36, 116, 196, 276];
const ROW_H = 32;
const CAP = 7;

@Component({
  selector: 'app-concept-map',
  imports: [RouterLink, ChapterChip, RichText, ConceptGraph],
  templateUrl: './concept-map.html',
  styleUrl: './concept-map.css',
})
export class ConceptMap {
  /** `?c=def-3.23` selects a concept. */
  readonly c = input<string>();
  private readonly router = inject(Router);

  protected readonly concepts = CONCEPTS;
  protected readonly chapterByN = CHAPTER_BY_N;
  private readonly relevance = conceptRelevance();
  private readonly topicHeat = topicRelevance();
  private readonly maxTopicHeat = Math.max(...this.topicHeat.values());
  private readonly maxConceptHeat = Math.max(...this.relevance.values());
  private readonly stats = typeStats();

  /** Chapters with their topics (only topics that have numbered concepts). */
  protected readonly groups = CHAPTERS.map((ch) => ({
    ch,
    /** Percent of all exam task-type weight that draws on this chapter's sections. */
    weight:
      (100 *
        [...this.topicHeat]
          .filter(([id]) => id.startsWith(`${ch.n}.`))
          .reduce((sum, [, v]) => sum + v, 0)) /
      [...this.topicHeat.values()].reduce((a, b) => a + b, 0),
    topics: TOPICS.filter((t) => t.chapter === ch.n && t.concepts.length > 0).map((t) => ({
      ...t,
      heat: (this.topicHeat.get(t.id) ?? 0) / this.maxTopicHeat,
    })),
  })).filter((g) => g.topics.length > 0);

  /** `?ch=4` opens a chapter; selecting a concept switches to its chapter. */
  readonly ch = input<string>();
  protected readonly chapter = linkedSignal<ChapterNumber>(() => {
    const n = Number(this.ch());
    if (this.groups.some((g) => g.ch.n === n)) return n as ChapterNumber;
    return this.selected()?.chapter ?? this.groups[0].ch.n;
  });

  /** `?view=list` shows the list instead of the graph. */
  readonly view = input<string>();
  protected readonly mode = linkedSignal<'graph' | 'list'>(() =>
    this.view() === 'list' ? 'list' : 'graph',
  );
  protected setMode(m: 'graph' | 'list'): void {
    this.mode.set(m);
    void this.router.navigate([], {
      queryParams: { view: m === 'list' ? 'list' : null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  /** Stable function references for the graph's inputs. */
  protected readonly stateFn = (id: string) => this.nodeState(id);
  protected readonly heatFn = (c: Concept) => this.heatLevel(c);
  /** Concepts of the current chapter, in script order (after the filter). */
  protected readonly shownConcepts = computed(() => this.group().topics.flatMap((t) => t.shown));

  /** Hide concepts that no exam task type draws on. */
  protected readonly relevantOnly = signal(false);

  protected readonly group = computed(() => {
    const g = this.groups.find((x) => x.ch.n === this.chapter()) ?? this.groups[0];
    const only = this.relevantOnly();
    return {
      ...g,
      topics: g.topics
        .map((t) => ({
          ...t,
          shown: only ? t.concepts.filter((c) => this.heatLevel(c) > 0) : t.concepts,
        }))
        .filter((t) => t.shown.length > 0),
    };
  });
  protected readonly visibleCount = computed(() =>
    this.group().topics.reduce((m, t) => m + t.shown.length, 0),
  );

  /** Per chapter: how many prerequisites / uses of the selection it contains. */
  protected readonly linkedPerChapter = computed(() => {
    const out = new Map<number, number>();
    for (const id of [...this.ancestors(), ...this.descendants()]) {
      const c = CONCEPT_BY_ID.get(id);
      if (c) out.set(c.chapter, (out.get(c.chapter) ?? 0) + 1);
    }
    return out;
  });

  protected setChapter(n: ChapterNumber): void {
    this.chapter.set(n);
    void this.router.navigate([], {
      queryParams: { ch: n, c: this.selectedId() ?? null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected readonly query = signal('');
  protected readonly selectedId = signal<string | undefined>(undefined);

  constructor() {
    effect(() => {
      const id = this.c();
      untracked(() => this.selectedId.set(id && CONCEPT_BY_ID.has(id) ? id : undefined));
    });
  }

  protected readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? CONCEPT_BY_ID.get(id) : undefined;
  });
  private readonly ancestors = computed(
    () => new Set(this.selectedId() ? ancestorsOf(this.selectedId() as string) : []),
  );
  private readonly descendants = computed(
    () => new Set(this.selectedId() ? descendantsOf(this.selectedId() as string) : []),
  );

  protected readonly matches = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (q.length < 2) return [];
    return CONCEPTS.filter((c) =>
      `${c.citation} ${c.number} ${c.label}`.toLowerCase().includes(q),
    ).slice(0, 8);
  });

  protected readonly selectedTypes = computed(() => {
    const id = this.selectedId();
    return id ? this.stats.filter((s) => s.type.concepts.includes(id)) : [];
  });

  /**
   * The neighbourhood of the selection as a small layered graph:
   * prerequisites of prerequisites → prerequisites → selection → direct uses.
   */
  protected readonly graph = computed(() => {
    const sel = this.selected();
    if (!sel) return undefined;
    const deps1 = sel.deps.slice(0, CAP);
    const deps2 = [...new Set(deps1.flatMap((d) => CONCEPT_BY_ID.get(d)?.deps ?? []))].filter(
      (d) => !deps1.includes(d) && d !== sel.id,
    );
    const cols = [deps2.slice(0, CAP), deps1, [sel.id], sel.usedBy.slice(0, CAP)];
    const extra = [
      deps2.length - cols[0].length,
      sel.deps.length - deps1.length,
      0,
      sel.usedBy.length - cols[3].length,
    ];
    const rows = Math.max(1, ...cols.map((c) => c.length));
    const height = rows * ROW_H + 16;
    const nodes = new Map<string, GraphNode>();
    cols.forEach((col, ci) => {
      const top = (height - col.length * ROW_H) / 2 + ROW_H / 2;
      col.forEach((id, k) => {
        const c = CONCEPT_BY_ID.get(id);
        if (!c || nodes.has(id)) return;
        nodes.set(id, {
          id,
          x: COL_X[ci],
          y: top + k * ROW_H,
          label: `${this.kindShort(c)}${c.number}`,
          chapter: c.chapter,
          kind: c.kind,
        });
      });
    });
    const edges: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const link = (from: string, to: string) => {
      const a = nodes.get(from);
      const b = nodes.get(to);
      if (a && b && a.x < b.x) edges.push({ x1: a.x + 33, y1: a.y, x2: b.x - 33, y2: b.y });
    };
    for (const d of cols[1]) {
      link(d, sel.id);
      for (const dd of CONCEPT_BY_ID.get(d)?.deps ?? []) link(dd, d);
    }
    for (const u of cols[3]) link(sel.id, u);
    return { nodes: [...nodes.values()], edges, height, extra };
  });

  protected select(id: string | undefined): void {
    const ch = (id ? CONCEPT_BY_ID.get(id)?.chapter : undefined) ?? this.chapter();
    this.chapter.set(ch);
    void this.router.navigate([], {
      queryParams: { c: id ?? null, ch },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    this.selectedId.set(id);
    this.query.set('');
  }

  protected nodeState(id: string): NodeState {
    const sel = this.selectedId();
    if (!sel) return 'normal';
    if (id === sel) return 'selected';
    if (this.ancestors().has(id)) return 'ancestor';
    if (this.descendants().has(id)) return 'descendant';
    return 'dim';
  }

  /** 0–3 dots of exam relevance. */
  protected heatLevel(c: Concept): number {
    const r = this.relevance.get(c.id) ?? 0;
    return r === 0 ? 0 : Math.max(1, Math.ceil((r / this.maxConceptHeat) * 3));
  }

  protected heatDots(c: Concept): readonly number[] {
    return Array.from({ length: this.heatLevel(c) }, (_, i) => i);
  }

  protected kindShort(c: Concept): string {
    return c.kind === 'definition'
      ? 'D'
      : c.kind === 'theorem'
        ? 'T'
        : c.kind === 'lemma'
          ? 'L'
          : 'C';
  }

  protected conceptLabel(id: string): string {
    const c = CONCEPT_BY_ID.get(id);
    return c ? `${c.citation} · ${c.label}` : id;
  }

  protected chapterColor(n: number): string {
    return this.chapterByN.get(n as Concept['chapter'])?.color ?? 'var(--brand)';
  }
}
