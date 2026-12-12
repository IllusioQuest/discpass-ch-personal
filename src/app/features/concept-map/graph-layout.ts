/**
 * Layout of a chapter's dependency graph as swim lanes: one lane per
 * section (top to bottom in script order), and a column per dependency
 * depth — a concept sits one column right of its deepest prerequisite in
 * the chapter, so every edge points to the right.
 */
export interface LayoutNode {
  readonly id: string;
  readonly lane: string;
  /** Prerequisites; only those inside the graph are drawn. */
  readonly deps: readonly string[];
}

export interface PlacedNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly layer: number;
}

export interface PlacedLane {
  readonly id: string;
  readonly y: number;
  readonly height: number;
}

export interface PlacedEdge {
  readonly from: string;
  readonly to: string;
  /** SVG path, a horizontal S-curve. */
  readonly d: string;
}

export interface GraphLayout {
  readonly nodes: readonly PlacedNode[];
  readonly lanes: readonly PlacedLane[];
  readonly edges: readonly PlacedEdge[];
  readonly width: number;
  readonly height: number;
}

export const DIMS = {
  nodeW: 62,
  nodeH: 28,
  col: 80,
  row: 36,
  laneHead: 24,
  lanePad: 8,
  left: 12,
} as const;

export function layoutLanes(
  nodes: readonly LayoutNode[],
  laneOrder: readonly string[],
): GraphLayout {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const layer = new Map<string, number>();
  const depth = (id: string, seen: Set<string>): number => {
    const known = layer.get(id);
    if (known !== undefined) return known;
    if (seen.has(id)) return 0; // a cycle would be a data error; do not loop
    seen.add(id);
    const n = byId.get(id) as LayoutNode;
    const deps = n.deps.filter((d) => byId.has(d));
    const v = deps.length === 0 ? 0 : 1 + Math.max(...deps.map((d) => depth(d, seen)));
    layer.set(id, v);
    return v;
  };
  nodes.forEach((n) => depth(n.id, new Set()));

  const lanes: PlacedLane[] = [];
  const placed: PlacedNode[] = [];
  let y = 0;
  for (const lane of laneOrder) {
    const inLane = nodes.filter((n) => n.lane === lane);
    if (inLane.length === 0) continue;
    const stack = new Map<number, number>();
    const at: PlacedNode[] = [];
    for (const n of inLane) {
      const l = layer.get(n.id) as number;
      const k = stack.get(l) ?? 0;
      stack.set(l, k + 1);
      at.push({
        id: n.id,
        layer: l,
        x: DIMS.left + l * DIMS.col,
        y: y + DIMS.laneHead + k * DIMS.row,
      });
    }
    const rows = Math.max(...stack.values());
    const height = DIMS.laneHead + rows * DIMS.row + DIMS.lanePad;
    lanes.push({ id: lane, y, height });
    placed.push(...at);
    y += height;
  }

  const pos = new Map(placed.map((p) => [p.id, p]));
  const edges: PlacedEdge[] = [];
  for (const n of nodes) {
    const b = pos.get(n.id);
    if (!b) continue;
    for (const dep of n.deps) {
      const a = pos.get(dep);
      if (!a) continue;
      const x1 = a.x + DIMS.nodeW;
      const y1 = a.y + DIMS.nodeH / 2;
      const x2 = b.x;
      const y2 = b.y + DIMS.nodeH / 2;
      const c = Math.max(14, (x2 - x1) / 2);
      edges.push({
        from: dep,
        to: n.id,
        d: `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`,
      });
    }
  }
  const maxLayer = Math.max(0, ...placed.map((p) => p.layer));
  return {
    nodes: placed,
    lanes,
    edges,
    width: DIMS.left * 2 + maxLayer * DIMS.col + DIMS.nodeW,
    height: y,
  };
}
