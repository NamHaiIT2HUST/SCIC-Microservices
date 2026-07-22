import type { BuildingGraph, EvacuationPath } from '../types';

/**
 * Dijkstra don gian tren do thi toa nha, chi dung o che do Mock (demo khong
 * co backend that). Server-sic (Rust) da co ban chinh thuc voy trong so dong
 * (dua vao muc do nguy hiem) - ham nay chi mo phong hanh vi tuong tu de demo
 * khong bi "cung" duong di.
 */
export function nearestExitPath(
  graph: BuildingGraph,
  startId: number,
  blockedNodes: Set<number> = new Set(),
): EvacuationPath | null {
  const adjacency = new Map<number, Array<{ to: number; weight: number }>>();
  for (const id of graph.nodes) adjacency.set(id, []);
  for (const [a, b, w] of graph.edges) {
    if (blockedNodes.has(a) || blockedNodes.has(b)) continue;
    adjacency.get(a)?.push({ to: b, weight: w });
    adjacency.get(b)?.push({ to: a, weight: w });
  }

  const dist = new Map<number, number>();
  const prev = new Map<number, number>();
  const visited = new Set<number>();
  for (const id of graph.nodes) dist.set(id, Infinity);
  dist.set(startId, 0);

  const pending = new Set(graph.nodes);
  while (pending.size > 0) {
    let current = -1;
    let currentDist = Infinity;
    for (const id of pending) {
      const d = dist.get(id) ?? Infinity;
      if (d < currentDist) {
        currentDist = d;
        current = id;
      }
    }
    if (current === -1) break;
    pending.delete(current);
    visited.add(current);

    for (const { to, weight } of adjacency.get(current) ?? []) {
      if (visited.has(to)) continue;
      const alt = currentDist + weight;
      if (alt < (dist.get(to) ?? Infinity)) {
        dist.set(to, alt);
        prev.set(to, current);
      }
    }
  }

  let bestExit = -1;
  let bestDist = Infinity;
  for (const exit of graph.exits) {
    const d = dist.get(exit) ?? Infinity;
    if (d < bestDist) {
      bestDist = d;
      bestExit = exit;
    }
  }
  if (bestExit === -1 || bestDist === Infinity) return null;

  const path: number[] = [bestExit];
  let cursor = bestExit;
  while (cursor !== startId) {
    const p = prev.get(cursor);
    if (p === undefined) return null;
    path.unshift(p);
    cursor = p;
  }

  return { node_id: startId, path, total_weight: bestDist, exit_node: bestExit };
}
