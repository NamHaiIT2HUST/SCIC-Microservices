import type {
  BuildingGraph,
  EvacuateAllResponse,
  EvacuateSingleResponse,
  FireStatusResponse,
  NodeData,
} from '../types';

// Diem duy nhat trong toan app biet ve base URL that su cua backend.
// Doi backend (server-sic <-> api-gateway) chi can sua bien moi truong,
// khong phai sua component nao khac.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws';

const REQUEST_TIMEOUT_MS = 4000;

async function apiFetch<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`${path} responded with ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  getStatus: () => apiFetch<NodeData[]>('/api/status'),
  getFireStatus: () => apiFetch<FireStatusResponse>('/api/fire/status'),
  getEvacuateAll: () => apiFetch<EvacuateAllResponse>('/api/evacuate/all'),
  getEvacuateNode: (nodeId: number) => apiFetch<EvacuateSingleResponse>(`/api/evacuate/${nodeId}`),
  getBuildingGraph: () => apiFetch<BuildingGraph>('/api/building/graph'),
};
