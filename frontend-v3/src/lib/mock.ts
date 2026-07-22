import { nearestExitPath } from './dijkstra';
import type { BuildingGraph, EvacuationPath, FireNodeInfo, NodeData } from '../types';

// Phan anh dung building_graph.json that cua server-sic (luoi 5 cot x 4 hang,
// loi ra o cac node 5/10/15/20) de che do Mock giong het bo cuc thi that.
export const MOCK_GRAPH: BuildingGraph = {
  nodes: Array.from({ length: 20 }, (_, i) => i + 1),
  edges: [
    [1, 2, 4], [2, 3, 4], [3, 4, 4], [4, 5, 4],
    [6, 7, 4], [7, 8, 4], [8, 9, 4], [9, 10, 4],
    [11, 12, 4], [12, 13, 4], [13, 14, 4], [14, 15, 4],
    [16, 17, 4], [17, 18, 4], [18, 19, 4], [19, 20, 4],
    [1, 6, 6], [6, 11, 6], [11, 16, 6],
    [2, 7, 6], [7, 12, 6], [12, 17, 6],
    [3, 8, 6], [8, 13, 6], [13, 18, 6],
    [4, 9, 6], [9, 14, 6], [14, 19, 6],
    [5, 10, 6], [10, 15, 6], [15, 20, 6],
  ],
  exits: [5, 10, 15, 20],
};

const FIRE_PRONE_NODES = [7, 14];

export interface MockTick {
  nodes: NodeData[];
  fireNodes: FireNodeInfo[];
  hasFire: boolean;
  paths: EvacuationPath[];
}

let fireLatch = false;

export function generateMockTick(): MockTick {
  // Giu lua "chay" mot chuoi vai nhip lien tiep thay vi nhay lien tuc, cho
  // giong hanh vi cam bien that (co quan tinh nhiet/khoi).
  if (!fireLatch && Math.random() > 0.85) fireLatch = true;
  else if (fireLatch && Math.random() > 0.9) fireLatch = false;

  const fireNodeIds = new Set(fireLatch ? FIRE_PRONE_NODES : []);

  const nodes: NodeData[] = MOCK_GRAPH.nodes.map((id) => {
    const isFire = fireNodeIds.has(id);
    return {
      node_id: id,
      timestamp: Date.now(),
      temperature: isFire ? 68 + Math.random() * 45 : 24 + Math.random() * 6,
      smoke: isFire ? 780 + Math.random() * 220 : 280 + Math.random() * 90,
      flame: isFire,
      battery: Math.max(5, Math.floor(60 + Math.random() * 40 - id * 0.4)),
      status: isFire ? 2 : 0,
    };
  });

  const fireNodes: FireNodeInfo[] = [...fireNodeIds].map((id) => ({
    node_id: id,
    is_fire: true,
    fire_probability: 0.9 + Math.random() * 0.1,
    risk_level: 'Critical',
    details: { temperature_score: 0.95, smoke_score: 0.9, flame_factor: 1, trend_factor: 0.6, anomaly_score: 0.2 },
  }));

  const paths: EvacuationPath[] = MOCK_GRAPH.nodes
    .filter((id) => !fireNodeIds.has(id))
    .map((id) => nearestExitPath(MOCK_GRAPH, id, fireNodeIds))
    .filter((p): p is EvacuationPath => p !== null);

  return { nodes, fireNodes, hasFire: fireNodeIds.size > 0, paths };
}
