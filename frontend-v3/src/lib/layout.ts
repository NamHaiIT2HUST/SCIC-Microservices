import type { BuildingGraph } from '../types';

export interface NodePosition {
  x: number;
  y: number;
  col: number;
  row: number;
}

export const MAP_PAD = 56;
export const NODE_SPACING_X = 120;
export const NODE_SPACING_Y = 104;

/**
 * building_graph.json khong mang toa do hinh hoc, chi co canh (edges) dang
 * [from, to, weight]. Ta suy ra so cot cua luoi bang cach tim khoang cach
 * id pho bien nhat giua cac canh "doc" (b - a > 1) - vi node duoc danh so
 * tuan tu theo hang (row-major). Cach nay tu thich nghi neu building_graph
 * thay doi kich thuoc, thay vi hardcode 5 cot nhu cac ban FE truoc.
 */
export function inferColumnCount(graph: BuildingGraph, fallback = 5): number {
  const verticalGaps = new Map<number, number>();
  for (const [a, b] of graph.edges) {
    const gap = Math.abs(b - a);
    if (gap > 1) verticalGaps.set(gap, (verticalGaps.get(gap) ?? 0) + 1);
  }
  if (verticalGaps.size === 0) return fallback;
  return [...verticalGaps.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

export function computeLayout(graph: BuildingGraph | null): {
  cols: number;
  rows: number;
  positions: Record<number, NodePosition>;
} {
  if (!graph || graph.nodes.length === 0) {
    return { cols: 5, rows: 4, positions: {} };
  }

  const cols = inferColumnCount(graph);
  const rows = Math.ceil(graph.nodes.length / cols);
  const positions: Record<number, NodePosition> = {};

  graph.nodes.forEach((id, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    positions[id] = {
      col,
      row,
      x: MAP_PAD + col * NODE_SPACING_X,
      y: MAP_PAD + row * NODE_SPACING_Y,
    };
  });

  return { cols, rows, positions };
}
