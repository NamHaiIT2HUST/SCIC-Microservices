import { AlertTriangle, Flame, Radio, Thermometer } from 'lucide-react';
import { useMemo } from 'react';
import { useFireStore } from '../../store/useFireStore';

export default function StatCards() {
  const graph = useFireStore((s) => s.graph);
  const nodes = useFireStore((s) => s.nodes);
  const fireStatus = useFireStore((s) => s.fireStatus);

  const stats = useMemo(() => {
    const nodeIds = graph?.nodes ?? Object.keys(nodes).map(Number);
    const values = nodeIds.map((id) => nodes[id]).filter((n): n is NonNullable<typeof n> => !!n);
    const dangerCount = nodeIds.filter((id) => fireStatus[id]?.is_fire || nodes[id]?.flame || nodes[id]?.status === 2).length;
    const warningCount = nodeIds.filter((id) => nodes[id]?.status === 1).length - dangerCount;
    const avgTemp = values.length ? values.reduce((sum, n) => sum + n.temperature, 0) / values.length : 0;

    return {
      total: nodeIds.length,
      online: values.length,
      danger: dangerCount,
      warning: Math.max(warningCount, 0),
      avgTemp,
    };
  }, [graph, nodes, fireStatus]);

  return (
    <div className="stat-grid">
      <div className="card stat-card">
        <span className="stat-label"><Radio size={12} /> Node đang hoạt động</span>
        <span className="stat-value">{stats.online}/{stats.total}</span>
      </div>
      <div className="card stat-card danger">
        <span className="stat-label"><Flame size={12} /> Node đang cháy</span>
        <span className="stat-value">{stats.danger}</span>
      </div>
      <div className="card stat-card warning">
        <span className="stat-label"><AlertTriangle size={12} /> Node cảnh báo</span>
        <span className="stat-value">{stats.warning}</span>
      </div>
      <div className="card stat-card normal">
        <span className="stat-label"><Thermometer size={12} /> Nhiệt độ trung bình</span>
        <span className="stat-value">{stats.avgTemp.toFixed(1)}°C</span>
      </div>
    </div>
  );
}
