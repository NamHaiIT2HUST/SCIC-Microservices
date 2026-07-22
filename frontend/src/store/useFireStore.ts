import { create } from 'zustand';

export interface NodeData {
  node_id: number;
  temperature: number;
  smoke: number;
  flame: boolean;
  battery: number;
  status: number;
  timestamp: number;
}

export interface FireStatus {
  node_id: number;
  is_fire: boolean;
  fire_probability: number;
  risk_level: string;
}

export interface PathData {
  node_id: number;
  path: number[];
  total_weight: number;
  exit_node: number;
}

interface FireState {
  nodes: Record<number, NodeData>;
  fireStatus: Record<number, FireStatus>;
  paths: Record<number, PathData>;
  graph: any;
  selectedNode: number | null;
  showPaths: boolean;
  showHeat: boolean;
  hasGlobalFire: boolean;
  isConnected: boolean;
  
  // Actions
  setNodes: (nodes: NodeData[]) => void;
  updateNode: (node: NodeData) => void;
  setFireStatus: (hasFire: boolean, fireNodes: FireStatus[]) => void;
  setPaths: (paths: PathData[]) => void;
  setGraph: (graph: any) => void;
  setSelectedNode: (id: number | null) => void;
  togglePaths: () => void;
  toggleHeat: () => void;
  setIsConnected: (status: boolean) => void;
}

export const useFireStore = create<FireState>((set) => ({
  nodes: {},
  fireStatus: {},
  paths: {},
  graph: null,
  selectedNode: null,
  showPaths: true,
  showHeat: false,
  hasGlobalFire: false,
  isConnected: false,

  setNodes: (nodesList) => set(() => {
    // Replace hoàn toàn, không merge với state cũ — tránh stale data
    const newNodes: Record<number, NodeData> = {};
    nodesList.forEach(n => newNodes[n.node_id] = n);
    return { nodes: newNodes };
  }),

  updateNode: (node) => set((state) => ({
    nodes: { ...state.nodes, [node.node_id]: node }
  })),

  setFireStatus: (hasFire, fireNodesList) => set(() => {
    const newFireStatus: Record<number, FireStatus> = {};
    fireNodesList.forEach(f => newFireStatus[f.node_id] = f);
    return { hasGlobalFire: hasFire, fireStatus: newFireStatus };
  }),

  setPaths: (pathsList) => set(() => {
    // Replace hoàn toàn, không merge với state cũ — tránh stale path khi topology thay đổi
    const newPaths: Record<number, PathData> = {};
    pathsList.forEach(p => newPaths[p.node_id] = p);
    return { paths: newPaths };
  }),

  setGraph: (graph) => set({ graph }),
  
  setSelectedNode: (id) => set({ selectedNode: id }),
  
  togglePaths: () => set((state) => ({ showPaths: !state.showPaths })),
  
  toggleHeat: () => set((state) => ({ showHeat: !state.showHeat })),

  setIsConnected: (status) => set({ isConnected: status })
}));
