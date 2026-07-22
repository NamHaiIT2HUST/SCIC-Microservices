import { Battery, Thermometer, Wind } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useFireStore } from '../../store/useFireStore';

type FilterKey = 'all' | 'warning' | 'danger';

export default function NodeList() {
  const graph = useFireStore((s) => s.graph);
  const nodes = useFireStore((s) => s.nodes);
  const fireStatus = useFireStore((s) => s.fireStatus);
  const selectedNode = useFireStore((s) => s.selectedNode);
  const setSelectedNode = useFireStore((s) => s.setSelectedNode);
  const [filter, setFilter] = useState<FilterKey>('all');

  const nodeIds = graph?.nodes ?? Object.keys(nodes).map(Number).sort((a, b) => a - b);

  const filtered = useMemo(() => {
    return nodeIds.filter((id) => {
      const n = nodes[id];
      const isDanger = fireStatus[id]?.is_fire || n?.flame || n?.status === 2;
      const isWarning = !isDanger && n?.status === 1;
      if (filter === 'danger') return isDanger;
      if (filter === 'warning') return isWarning || isDanger;
      return true;
    });
  }, [nodeIds, nodes, fireStatus, filter]);

  const dangerCount = nodeIds.filter((id) => fireStatus[id]?.is_fire || nodes[id]?.flame || nodes[id]?.status === 2).length;

  return (
    <div className="sidebar">
      <h2>Danh sách Node ({nodeIds.length})</h2>

      <div className="node-filter-row">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Tất cả</button>
        <button className={filter === 'warning' ? 'active' : ''} onClick={() => setFilter('warning')}>Cảnh báo</button>
        <button className={filter === 'danger' ? 'active' : ''} onClick={() => setFilter('danger')}>
          Cháy {dangerCount > 0 && <span className="badge-count">{dangerCount}</span>}
        </button>
      </div>

      {filtered.length === 0 && (
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.82rem', padding: '12px 4px' }}>
          Không có node nào khớp bộ lọc.
        </p>
      )}

      {filtered.map((id) => {
        const n = nodes[id];
        const isDanger = fireStatus[id]?.is_fire || n?.flame || n?.status === 2;
        const isWarning = !isDanger && n?.status === 1;
        const cardClass = [
          'node-card',
          selectedNode === id ? 'active' : '',
          isDanger ? 'danger' : isWarning ? 'warning' : '',
        ].filter(Boolean).join(' ');

        const dotColor = isDanger ? 'var(--status-danger)' : isWarning ? 'var(--status-warning)' : n ? 'var(--status-normal)' : 'var(--text-tertiary)';

        return (
          <div key={id} className={cardClass} onClick={() => setSelectedNode(id)}>
            <div className="node-info">
              <h3>Node {id}</h3>
              <p>
                {n ? (
                  <>
                    <span><Thermometer size={12} /> {n.temperature.toFixed(1)}°C</span>
                    <span><Wind size={12} /> {n.smoke.toFixed(0)} ppm</span>
                    <span><Battery size={12} /> {n.battery}%</span>
                  </>
                ) : (
                  'Chưa có dữ liệu'
                )}
              </p>
            </div>
            <span className="node-status-dot" style={{ background: dotColor }} />
          </div>
        );
      })}
    </div>
  );
}
