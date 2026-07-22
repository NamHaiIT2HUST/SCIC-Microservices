import { create } from 'zustand';
import { EVENT_LOG_MAX_ITEMS, HISTORY_MAX_POINTS, STORAGE_KEYS } from '../lib/constants';
import type {
  BuildingGraph,
  ConnectionMode,
  EvacuationPath,
  EventSeverity,
  FireNodeInfo,
  HistoryPoint,
  NodeData,
  SystemEvent,
} from '../types';

function loadMockMode(): boolean {
  return localStorage.getItem(STORAGE_KEYS.mockMode) === '1';
}

let eventSeq = 0;
function makeEvent(severity: EventSeverity, message: string, nodeId?: number): SystemEvent {
  eventSeq += 1;
  return { id: `${Date.now()}-${eventSeq}`, timestamp: Date.now(), severity, message, nodeId };
}

interface FireState {
  graph: BuildingGraph | null;
  nodes: Record<number, NodeData>;
  fireStatus: Record<number, FireNodeInfo>;
  paths: Record<number, EvacuationPath>;
  history: Record<number, HistoryPoint[]>;
  events: SystemEvent[];

  hasGlobalFire: boolean;
  selectedNode: number | null;
  showPaths: boolean;
  connectionMode: ConnectionMode;
  isMockMode: boolean;

  setGraph: (graph: BuildingGraph) => void;
  setNodes: (nodes: NodeData[]) => void;
  upsertNode: (node: NodeData) => void;
  setFireStatus: (hasFire: boolean, fireNodes: FireNodeInfo[]) => void;
  setPaths: (paths: EvacuationPath[]) => void;
  setSelectedNode: (id: number | null) => void;
  togglePaths: () => void;
  setConnectionMode: (mode: ConnectionMode) => void;
  toggleMockMode: () => void;
  resetSession: () => void;
  clearEvents: () => void;
}

function appendHistory(
  history: Record<number, HistoryPoint[]>,
  node: NodeData,
): Record<number, HistoryPoint[]> {
  const prev = history[node.node_id] ?? [];
  const next = [...prev, { timestamp: node.timestamp || Date.now(), temperature: node.temperature, smoke: node.smoke }];
  if (next.length > HISTORY_MAX_POINTS) next.shift();
  return { ...history, [node.node_id]: next };
}

function statusEventFor(prevStatus: number | undefined, node: NodeData): SystemEvent | null {
  if (prevStatus === undefined || prevStatus === node.status) return null;
  if (node.status === 2) {
    return makeEvent('danger', `Node ${node.node_id} phát hiện CHÁY (nhiệt độ ${node.temperature.toFixed(1)}°C, khói ${node.smoke.toFixed(0)} ppm).`, node.node_id);
  }
  if (node.status === 1) {
    return makeEvent('warning', `Node ${node.node_id} chuyển sang trạng thái cảnh báo.`, node.node_id);
  }
  if (node.status === 3) {
    return makeEvent('warning', `Node ${node.node_id} mất kết nối / hết pin.`, node.node_id);
  }
  if (prevStatus === 2 || prevStatus === 1) {
    return makeEvent('info', `Node ${node.node_id} đã trở lại trạng thái an toàn.`, node.node_id);
  }
  return null;
}

function pushEvent(events: SystemEvent[], event: SystemEvent | null): SystemEvent[] {
  if (!event) return events;
  const next = [event, ...events];
  if (next.length > EVENT_LOG_MAX_ITEMS) next.length = EVENT_LOG_MAX_ITEMS;
  return next;
}

export const useFireStore = create<FireState>((set) => ({
  graph: null,
  nodes: {},
  fireStatus: {},
  paths: {},
  history: {},
  events: [],

  hasGlobalFire: false,
  selectedNode: null,
  showPaths: true,
  connectionMode: 'offline',
  isMockMode: loadMockMode(),

  setGraph: (graph) => set({ graph }),

  setNodes: (nodesList) =>
    set((state) => {
      const newNodes = { ...state.nodes };
      let history = state.history;
      let events = state.events;
      nodesList.forEach((n) => {
        const prevStatus = newNodes[n.node_id]?.status;
        newNodes[n.node_id] = n;
        history = appendHistory(history, n);
        events = pushEvent(events, statusEventFor(prevStatus, n));
      });
      return { nodes: newNodes, history, events };
    }),

  upsertNode: (node) =>
    set((state) => {
      const prevStatus = state.nodes[node.node_id]?.status;
      const events = pushEvent(state.events, statusEventFor(prevStatus, node));
      return {
        nodes: { ...state.nodes, [node.node_id]: node },
        history: appendHistory(state.history, node),
        events,
      };
    }),

  setFireStatus: (hasFire, fireNodesList) =>
    set((state) => {
      const newFireStatus: Record<number, FireNodeInfo> = {};
      fireNodesList.forEach((f) => (newFireStatus[f.node_id] = f));
      let events = state.events;
      if (hasFire && !state.hasGlobalFire) {
        events = pushEvent(events, makeEvent('danger', `⚠ Hệ thống phát hiện cháy — kích hoạt sơ tán toàn diện.`));
      } else if (!hasFire && state.hasGlobalFire) {
        events = pushEvent(events, makeEvent('info', `Toàn bộ tòa nhà đã trở lại trạng thái an toàn.`));
      }
      return { hasGlobalFire: hasFire, fireStatus: newFireStatus, events };
    }),

  setPaths: (pathsList) =>
    set((state) => {
      const newPaths = { ...state.paths };
      pathsList.forEach((p) => (newPaths[p.node_id] = p));
      return { paths: newPaths };
    }),

  setSelectedNode: (id) => set({ selectedNode: id }),

  togglePaths: () => set((state) => ({ showPaths: !state.showPaths })),

  setConnectionMode: (mode) => set({ connectionMode: mode }),

  toggleMockMode: () =>
    set((state) => {
      const next = !state.isMockMode;
      localStorage.setItem(STORAGE_KEYS.mockMode, next ? '1' : '0');
      return { isMockMode: next };
    }),

  resetSession: () =>
    set({ nodes: {}, fireStatus: {}, paths: {}, history: {}, events: [], hasGlobalFire: false }),

  clearEvents: () => set({ events: [] }),
}));
