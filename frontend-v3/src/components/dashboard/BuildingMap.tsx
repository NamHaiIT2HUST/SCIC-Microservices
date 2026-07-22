import { Loader2, Route } from 'lucide-react';
import { useMemo } from 'react';
import { MAP_PAD, NODE_SPACING_X, NODE_SPACING_Y, computeLayout } from '../../lib/layout';
import { useFireStore } from '../../store/useFireStore';

const NODE_R = 23;

export default function BuildingMap() {
  const graph = useFireStore((s) => s.graph);
  const nodes = useFireStore((s) => s.nodes);
  const fireStatus = useFireStore((s) => s.fireStatus);
  const paths = useFireStore((s) => s.paths);
  const selectedNode = useFireStore((s) => s.selectedNode);
  const setSelectedNode = useFireStore((s) => s.setSelectedNode);
  const showPaths = useFireStore((s) => s.showPaths);
  const togglePaths = useFireStore((s) => s.togglePaths);

  const { cols, rows, positions } = useMemo(() => computeLayout(graph), [graph]);
  const exitSet = useMemo(() => new Set(graph?.exits ?? []), [graph]);

  const width = MAP_PAD * 2 + Math.max(cols - 1, 0) * NODE_SPACING_X;
  const height = MAP_PAD * 2 + Math.max(rows - 1, 0) * NODE_SPACING_Y;

  if (!graph) {
    return (
      <div className="map-container">
        <div className="empty-state">
          <Loader2 size={28} className="spin-icon" />
          <p>Đang tải sơ đồ tòa nhà…</p>
        </div>
      </div>
    );
  }

  const evacPath = showPaths && selectedNode ? paths[selectedNode] : null;

  return (
    <div className="map-container">
      <div className="map-toolbar">
        <h2 className="section-label">
          Bản đồ tòa nhà · {graph.nodes.length} node · {cols}×{rows}
        </h2>
        <button onClick={togglePaths} className={`pill-button ${showPaths ? 'active' : ''}`}>
          <Route size={14} /> {showPaths ? 'Đang hiện lối thoát' : 'Ẩn lối thoát'}
        </button>
      </div>

      <svg
        style={{ width: '100%', maxWidth: `${width}px`, aspectRatio: `${width}/${height}` }}
        viewBox={`0 0 ${width} ${height}`}
      >
        <defs>
          <marker id="arr-path" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M2 1L8 5L2 9" fill="none" stroke="var(--status-normal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </marker>
          <filter id="glow-fire" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-sel" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {graph.edges.map(([a, b]) => {
          const pa = positions[a];
          const pb = positions[b];
          if (!pa || !pb) return null;
          return (
            <line
              key={`edge-${a}-${b}`}
              x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
              stroke="var(--border-light)" strokeWidth="2" strokeDasharray="4 4"
            />
          );
        })}

        {evacPath?.path && evacPath.path.slice(0, -1).map((id, i) => {
          const a = positions[id];
          const b = positions[evacPath.path[i + 1]];
          if (!a || !b) return null;
          return (
            <line
              key={`evac-${id}-${i}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke="var(--status-normal)" strokeWidth="4" opacity="0.9"
              markerEnd="url(#arr-path)"
              style={{ animation: 'pulse-danger 2s infinite' }}
            />
          );
        })}

        {graph.nodes.map((id) => {
          const pos = positions[id];
          if (!pos) return null;
          const isDanger = fireStatus[id]?.is_fire || nodes[id]?.flame || nodes[id]?.status === 2;
          const isWarning = !isDanger && nodes[id]?.status === 1;
          const isOffline = nodes[id]?.status === 3;
          const isSel = selectedNode === id;
          const isExit = exitSet.has(id);

          const glow = isDanger ? 'url(#glow-fire)' : isSel ? 'url(#glow-sel)' : undefined;
          const fill = isDanger ? 'var(--status-danger)' : isWarning ? 'rgba(245,158,11,0.25)' : 'var(--bg-card)';
          const stroke = isDanger
            ? '#fca5a5'
            : isSel
              ? 'var(--accent-blue)'
              : isWarning
                ? 'var(--status-warning)'
                : isOffline
                  ? 'var(--text-tertiary)'
                  : 'var(--border-glass)';
          const textColor = isDanger || isSel ? '#fff' : isOffline ? 'var(--text-tertiary)' : 'var(--text-secondary)';

          return (
            <g key={`node-${id}`} style={{ cursor: 'pointer' }} onClick={() => setSelectedNode(id)}>
              {isExit && (
                <circle cx={pos.x} cy={pos.y} r={NODE_R + 9} fill="none" stroke="var(--status-normal)" strokeWidth="2" strokeDasharray="4 2" opacity="0.6" />
              )}
              <circle
                cx={pos.x} cy={pos.y} r={NODE_R}
                fill={fill} stroke={stroke} strokeWidth={isSel ? 3 : 2}
                filter={glow}
                style={{ transition: 'all 0.3s' }}
              />
              <text x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="central" fill={textColor} fontSize="14" fontWeight="600" style={{ pointerEvents: 'none' }}>
                {id}
              </text>
              {isDanger && (
                <text x={pos.x} y={pos.y - NODE_R - 10} textAnchor="middle" fontSize="16">🔥</text>
              )}
              {isExit && (
                <text x={pos.x} y={pos.y + NODE_R + 16} textAnchor="middle" fill="var(--status-normal)" fontSize="9" fontWeight="bold" letterSpacing="0.5">
                  LỐI RA
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="map-legend">
        <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--status-danger)' }} />Đang cháy</span>
        <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--status-warning)' }} />Cảnh báo</span>
        <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)' }} />Bình thường</span>
        <span className="legend-item"><span className="legend-dot" style={{ border: '1px dashed var(--status-normal)', background: 'transparent' }} />Lối thoát hiểm</span>
        <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--accent-blue)' }} />Đang chọn</span>
      </div>
    </div>
  );
}
