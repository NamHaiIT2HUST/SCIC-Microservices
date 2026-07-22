import { useMemo } from 'react';
import { MAP_PAD, NODE_SPACING_X, NODE_SPACING_Y, computeLayout } from '../../lib/layout';
import { useFireStore } from '../../store/useFireStore';

const NODE_R = 22;

export default function GraphView() {
  const graph = useFireStore((s) => s.graph);
  const nodes = useFireStore((s) => s.nodes);
  const fireStatus = useFireStore((s) => s.fireStatus);
  const selectedNode = useFireStore((s) => s.selectedNode);
  const setSelectedNode = useFireStore((s) => s.setSelectedNode);

  const { cols, rows, positions } = useMemo(() => computeLayout(graph), [graph]);
  const exitSet = useMemo(() => new Set(graph?.exits ?? []), [graph]);

  if (!graph) {
    return (
      <div className="empty-state">
        <p>Đang tải dữ liệu đồ thị tòa nhà (/api/building/graph)…</p>
      </div>
    );
  }

  const width = MAP_PAD * 2 + Math.max(cols - 1, 0) * NODE_SPACING_X;
  const height = MAP_PAD * 2 + Math.max(rows - 1, 0) * NODE_SPACING_Y;

  return (
    <div className="graph-page-canvas">
      <svg style={{ width: '100%', maxWidth: `${width}px`, aspectRatio: `${width}/${height}` }} viewBox={`0 0 ${width} ${height}`}>
        {graph.edges.map(([a, b, w]) => {
          const pa = positions[a];
          const pb = positions[b];
          if (!pa || !pb) return null;
          const mx = (pa.x + pb.x) / 2;
          const my = (pa.y + pb.y) / 2;
          return (
            <g key={`e-${a}-${b}`}>
              <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke="var(--border-light)" strokeWidth="2" />
              <rect x={mx - 10} y={my - 9} width="20" height="16" rx="4" fill="var(--bg-dark)" opacity="0.85" />
              <text x={mx} y={my + 3} textAnchor="middle" fontSize="10" fill="var(--text-secondary)" fontFamily="var(--font-mono)">{w}</text>
            </g>
          );
        })}

        {graph.nodes.map((id) => {
          const pos = positions[id];
          if (!pos) return null;
          const isExit = exitSet.has(id);
          const isDanger = fireStatus[id]?.is_fire || nodes[id]?.flame || nodes[id]?.status === 2;
          const isSel = selectedNode === id;

          return (
            <g key={`gn-${id}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedNode(id)}>
              <circle
                cx={pos.x} cy={pos.y} r={NODE_R}
                fill={isDanger ? 'var(--status-danger)' : isExit ? 'rgba(16,185,129,0.18)' : 'var(--bg-card)'}
                stroke={isDanger ? '#fca5a5' : isSel ? 'var(--accent-blue)' : isExit ? 'var(--status-normal)' : 'var(--border-glass)'}
                strokeWidth={isSel ? 3 : 2}
              />
              <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={isDanger ? '#fff' : isExit ? 'var(--status-normal)' : 'var(--text-secondary)'}>
                {id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
