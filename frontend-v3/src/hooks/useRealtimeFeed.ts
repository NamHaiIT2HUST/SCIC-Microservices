import { useEffect } from 'react';
import { api } from '../lib/apiClient';
import { POLL_INTERVAL_MS } from '../lib/constants';
import { MOCK_GRAPH, generateMockTick } from '../lib/mock';
import { FireSocket } from '../lib/socket';
import { useFireStore } from '../store/useFireStore';

const AUX_POLL_INTERVAL_MS = 4000;
const MOCK_TICK_INTERVAL_MS = 1800;
const MAX_STATUS_FAILURES = 3;

/**
 * Dieu phoi nguon du lieu cho toan app:
 * - Che do Mock: tu sinh du lieu gia lap, khong goi API/WS nao ca.
 * - Che do that: fetch REST 1 lan de co du lieu ngay khi tai trang, mo
 *   WebSocket /ws de nhan cap nhat sensor real-time, va tu dong roi ve
 *   polling REST neu WebSocket mat ket noi (xem lib/socket.ts).
 *   Rieng /api/fire/status va /api/evacuate/all (du lieu "toan cuc") van
 *   duoc lam moi dinh ky vi WS chi day payload cua tung node don le.
 */
export function useRealtimeFeed() {
  const isMockMode = useFireStore((s) => s.isMockMode);
  const setGraph = useFireStore((s) => s.setGraph);
  const setNodes = useFireStore((s) => s.setNodes);
  const upsertNode = useFireStore((s) => s.upsertNode);
  const setFireStatus = useFireStore((s) => s.setFireStatus);
  const setPaths = useFireStore((s) => s.setPaths);
  const setConnectionMode = useFireStore((s) => s.setConnectionMode);

  useEffect(() => {
    let disposed = false;
    let fallbackPollId: ReturnType<typeof setInterval> | null = null;
    let auxPollId: ReturnType<typeof setInterval> | null = null;
    let mockId: ReturnType<typeof setInterval> | null = null;
    let statusFailures = 0;

    if (isMockMode) {
      setGraph(MOCK_GRAPH);
      setConnectionMode('mock');
      const tick = () => {
        const { nodes, fireNodes, hasFire, paths } = generateMockTick();
        setNodes(nodes);
        setFireStatus(hasFire, fireNodes);
        setPaths(paths);
      };
      tick();
      mockId = setInterval(tick, MOCK_TICK_INTERVAL_MS);
      return () => {
        if (mockId) clearInterval(mockId);
      };
    }

    async function refreshFireAndPaths() {
      try {
        const [fireRes, pathRes] = await Promise.all([api.getFireStatus(), api.getEvacuateAll()]);
        if (disposed) return;
        setFireStatus(fireRes.has_fire, fireRes.fire_nodes ?? []);
        setPaths(pathRes.paths ?? []);
      } catch {
        // giu du lieu cu tren man hinh thay vi xoa trang khi loi tam thoi
      }
    }

    async function pollStatusOnce() {
      try {
        const data = await api.getStatus();
        if (disposed) return;
        if (Array.isArray(data)) {
          setNodes(data);
          statusFailures = 0;
        }
      } catch {
        statusFailures += 1;
        if (statusFailures >= MAX_STATUS_FAILURES) setConnectionMode('offline');
      }
    }

    setConnectionMode('polling');

    api
      .getBuildingGraph()
      .then((g) => {
        if (!disposed) setGraph(g);
      })
      .catch(() => {
        if (!disposed) setGraph(MOCK_GRAPH);
      });

    pollStatusOnce();
    refreshFireAndPaths();
    auxPollId = setInterval(refreshFireAndPaths, AUX_POLL_INTERVAL_MS);

    const socket = new FireSocket({
      onOpen: () => {
        statusFailures = 0;
        setConnectionMode('websocket');
        if (fallbackPollId) {
          clearInterval(fallbackPollId);
          fallbackPollId = null;
        }
      },
      onClose: () => {
        setConnectionMode('polling');
        if (!fallbackPollId) fallbackPollId = setInterval(pollStatusOnce, POLL_INTERVAL_MS);
      },
      onMessage: (msg) => {
        upsertNode(msg.payload);
        if (msg.evacuation_paths) setPaths(msg.evacuation_paths);
      },
    });
    socket.connect();

    return () => {
      disposed = true;
      socket.close();
      if (fallbackPollId) clearInterval(fallbackPollId);
      if (auxPollId) clearInterval(auxPollId);
    };
  }, [isMockMode, setGraph, setNodes, upsertNode, setFireStatus, setPaths, setConnectionMode]);
}
