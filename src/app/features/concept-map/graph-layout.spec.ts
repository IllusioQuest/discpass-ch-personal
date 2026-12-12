import { describe, expect, it } from 'vitest';
import { CONCEPTS, TOPICS } from '@content/course';
import { DIMS, layoutLanes } from './graph-layout';

describe('layoutLanes', () => {
  it('puts every concept right of its prerequisites', () => {
    for (const ch of [2, 3, 4, 5, 6]) {
      const cs = CONCEPTS.filter((c) => c.chapter === ch);
      const lanes = TOPICS.filter((t) => t.chapter === ch).map((t) => t.id);
      const g = layoutLanes(
        cs.map((c) => ({ id: c.id, lane: c.topic, deps: c.deps })),
        lanes,
      );
      expect(g.nodes.length).toBe(cs.length);
      const pos = new Map(g.nodes.map((n) => [n.id, n]));
      for (const e of g.edges) {
        expect((pos.get(e.from)?.x ?? 0) < (pos.get(e.to)?.x ?? 0)).toBe(true);
      }
    }
  });

  it('never overlaps two nodes and keeps them inside their lane', () => {
    const g = layoutLanes(
      [
        { id: 'a', lane: 'x', deps: [] },
        { id: 'b', lane: 'x', deps: [] },
        { id: 'c', lane: 'y', deps: ['a', 'b'] },
      ],
      ['x', 'y'],
    );
    const keys = g.nodes.map((n) => `${n.x},${n.y}`);
    expect(new Set(keys).size).toBe(3);
    expect(g.lanes.map((l) => l.id)).toEqual(['x', 'y']);
    const c = g.nodes.find((n) => n.id === 'c');
    expect(c?.layer).toBe(1);
    expect(c?.y).toBeGreaterThanOrEqual(g.lanes[1].y);
    expect(g.edges).toHaveLength(2);
    expect(g.width).toBe(DIMS.left * 2 + DIMS.col + DIMS.nodeW);
  });
});
