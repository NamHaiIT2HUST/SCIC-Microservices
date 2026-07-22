// Kieu du lieu dung chung, phan anh dung format JSON tra ve tu server-sic (Rust)
// va device-manager/api-gateway (Go) - xem server-sic/backend/src/controllers/readme.md

export const NODE_STATUS = {
  ALIVE: 0,
  WARNING: 1,
  FIRE: 2,
  DEAD: 3,
} as const;

export type NodeStatus = (typeof NODE_STATUS)[keyof typeof NODE_STATUS];

export interface NodeData {
  node_id: number;
  timestamp: number;
  temperature: number;
  smoke: number;
  flame: boolean;
  battery: number;
  status: NodeStatus;
}

export interface FireNodeDetail {
  temperature_score: number;
  smoke_score: number;
  flame_factor: number;
  trend_factor: number;
  anomaly_score: number;
}

export interface FireNodeInfo {
  node_id: number;
  is_fire: boolean;
  fire_probability: number;
  risk_level: string;
  details?: FireNodeDetail;
}

export interface FireStatusResponse {
  has_fire: boolean;
  fire_nodes: FireNodeInfo[];
}

export interface EvacuationPath {
  node_id: number;
  path: number[];
  total_weight: number;
  exit_node: number;
}

export interface EvacuateAllResponse {
  has_fire: boolean;
  paths: EvacuationPath[];
}

export interface EvacuateSingleResponse extends EvacuationPath {
  has_fire: boolean;
}

export type GraphEdge = [number, number, number];

export interface BuildingGraph {
  nodes: number[];
  edges: GraphEdge[];
  exits: number[];
}

export interface SensorAndPathUpdateMessage {
  type: 'SensorAndPathUpdate';
  payload: NodeData;
  evacuation_paths: EvacuationPath[] | null;
}

export type ConnectionMode = 'websocket' | 'polling' | 'mock' | 'offline';

export interface HistoryPoint {
  timestamp: number;
  temperature: number;
  smoke: number;
}

export type EventSeverity = 'info' | 'warning' | 'danger';

export interface SystemEvent {
  id: string;
  timestamp: number;
  severity: EventSeverity;
  message: string;
  nodeId?: number;
}
