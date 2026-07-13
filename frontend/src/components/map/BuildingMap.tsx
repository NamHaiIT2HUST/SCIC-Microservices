import { useFireStore } from '../../store/useFireStore';
import { RefreshCw, Map as MapIcon, Zap } from 'lucide-react';

const COLS = 5;
const ROWS = 4;
const SVG_PAD = 60;
const NODE_R = 24;
const NODE_SPACING_X = 120;
const NODE_SPACING_Y = 100;
const EXITS = new Set([5, 10, 15, 20]);

export default function BuildingMap() {
  const { 
    nodes, 
    fireStatus, 
    paths, 
    selectedNode, 
    setSelectedNode,
    showPaths,
    showHeat,
    togglePaths,
    toggleHeat,
    graph
  } = useFireStore();

  const nodePos = (id: number) => {
    const idx = id - 1;
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const x = SVG_PAD + col * NODE_SPACING_X + 40;
    const y = SVG_PAD + row * NODE_SPACING_Y + 30;
    return { x, y };
  };

  const getNodeStatus = (id: number) => {
    const fs = fireStatus[id];
    const p = nodes[id];
    if (!p) return 'unknown';
    if (p.status === 3) return 'dead';
    if (fs && fs.is_fire) return 'fire';
    if (fs && fs.risk_level === 'High') return 'warn';
    if (fs && fs.risk_level === 'Critical') return 'critical';
    return 'safe';
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'fire': return 'var(--color-fire)';
      case 'critical': return 'var(--color-critical)';
      case 'warn': return 'var(--color-warn)';
      case 'safe': return 'var(--color-safe)';
      case 'dead': return 'var(--color-border2)';
      default: return 'var(--color-border1)';
    }
  };

  const renderGridLines = () => {
    const lines = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const id = r * COLS + c + 1;
        const pos = nodePos(id);
        if (c < COLS - 1) {
          const pos2 = nodePos(id + 1);
          lines.push(<line key={`h-${id}`} x1={pos.x} y1={pos.y} x2={pos2.x} y2={pos2.y} stroke="var(--color-border1)" strokeWidth="2" strokeLinecap="round" />);
        }
        if (r < ROWS - 1) {
          const pos2 = nodePos(id + COLS);
          lines.push(<line key={`v-${id}`} x1={pos.x} y1={pos.y} x2={pos2.x} y2={pos2.y} stroke="var(--color-border1)" strokeWidth="2" strokeLinecap="round" />);
        }
      }
    }
    return lines;
  };

  const renderEvacuationPath = () => {
    if (!showPaths || !selectedNode) return null;
    const pt = paths[selectedNode];
    if (!pt || !pt.path) return null;

    const pathLines = [];
    for (let i = 0; i < pt.path.length - 1; i++) {
      const a = nodePos(pt.path[i]);
      const b = nodePos(pt.path[i + 1]);
      pathLines.push(
        <line 
          key={`path-${pt.path[i]}-${pt.path[i+1]}`}
          x1={a.x} y1={a.y} x2={b.x} y2={b.y} 
          stroke="var(--color-safe)" 
          strokeWidth="3.5" 
          strokeDasharray="8 4" 
          opacity="0.8" 
          markerEnd="url(#arr-path)"
        />
      );
    }
    return pathLines;
  };

  const renderNodes = () => {
    const nodeElements = [];
    for (let id = 1; id <= 20; id++) {
      const pos = nodePos(id);
      const s = getNodeStatus(id);
      const p = nodes[id];
      const col = getStatusColor(s);
      const isExit = EXITS.has(id);
      const isSel = selectedNode === id;
      const isFire = s === 'fire' || s === 'critical';
      const isDead = s === 'dead';

      let heatOverlay = null;
      if (showHeat && p) {
        const t = Math.min((p.temperature || 0) / 100, 1);
        heatOverlay = <circle cx={pos.x} cy={pos.y} r={NODE_R + 10} fill={`rgba(234,88,12,${t * 0.3})`} />;
      }

      const glowAttr = isFire ? "url(#glow-fire)" : undefined;
      const selRing = isSel ? <circle cx={pos.x} cy={pos.y} r={NODE_R + 8} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.8"/> : null;
      const exitRing = isExit ? <circle cx={pos.x} cy={pos.y} r={NODE_R + 5} fill="none" stroke="var(--color-safe)" strokeWidth="1.5" opacity="0.5"/> : null;
      
      const fillCol = isFire ? 'rgba(234,88,12,.15)' : isDead ? 'var(--color-bg3)' : 'var(--color-panel)';
      const strokeW = isFire ? 2.5 : 2;

      nodeElements.push(
        <g key={`node-${id}`} style={{ cursor: 'pointer', transition: 'all 0.3s' }} onClick={() => setSelectedNode(id)}>
          {heatOverlay}
          {selRing}
          {exitRing}
          <circle 
            cx={pos.x} cy={pos.y} r={NODE_R} 
            fill={fillCol} stroke={col} strokeWidth={strokeW} 
            filter={glowAttr}
          />
          <text 
            x={pos.x} y={pos.y} 
            textAnchor="middle" dominantBaseline="central" 
            fill={isDead ? 'var(--muted)' : col} 
            fontFamily="'Barlow',sans-serif" fontSize="16" fontWeight="700" 
            style={{ pointerEvents: 'none' }}
          >
            {id}
          </text>
          {p && !isDead && (
            <text 
              x={pos.x} y={pos.y + 16} 
              textAnchor="middle" dominantBaseline="central" 
              fill={col} fontFamily="'Barlow',sans-serif" fontWeight="600" fontSize="10" 
              style={{ pointerEvents: 'none' }} opacity="0.9"
            >
              {p.temperature?.toFixed(0)}°
            </text>
          )}
          {isExit && (
            <text x={pos.x} y={pos.y + NODE_R + 14} textAnchor="middle" fill="var(--color-safe)" fontFamily="'Barlow',sans-serif" fontSize="11" fontWeight="700" opacity="0.9">LỐI RA</text>
          )}
          {isFire && (
            <text x={pos.x} y={pos.y - NODE_R - 10} textAnchor="middle" fill="var(--color-fire)" fontSize="14">🔥</text>
          )}
          {isDead && (
            <text x={pos.x} y={pos.y - NODE_R - 10} textAnchor="middle" fill="var(--color-muted)" fontSize="12">✖</text>
          )}
        </g>
      );
    }
    return nodeElements;
  };

  return (
    <div className="relative flex flex-col bg-bg overflow-hidden h-full">
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-border1 bg-panel shrink-0">
        <span className="font-sans font-bold text-sm text-textMain flex items-center gap-2">
          <MapIcon className="w-4 h-4 text-accent" />
          BẢN ĐỒ TÒA NHÀ — LƯỚI 4×5
        </span>
        <div className="flex gap-2.5">
          <button 
            className={`font-sans text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition-all ${
              showPaths ? 'border-accent text-accent bg-sky-50 shadow-[0_1px_3px_rgba(2,132,199,0.1)]' : 'bg-bg2 border-border1 text-muted hover:border-accent hover:text-accent hover:bg-panel'
            }`}
            onClick={togglePaths}
          >
            Đường thoát
          </button>
          <button 
            className={`font-sans text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition-all ${
              showHeat ? 'border-accent text-accent bg-sky-50 shadow-[0_1px_3px_rgba(2,132,199,0.1)]' : 'bg-bg2 border-border1 text-muted hover:border-accent hover:text-accent hover:bg-panel'
            }`}
            onClick={toggleHeat}
          >
            Nhiệt độ
          </button>
          <button 
            className="font-sans text-xs font-semibold px-3.5 py-1.5 rounded-lg border bg-bg2 border-border1 text-muted hover:border-accent hover:text-accent hover:bg-panel flex items-center gap-1.5 transition-all"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Làm mới
          </button>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center relative overflow-hidden">
        {(!graph && Object.keys(nodes).length === 0) ? (
          <div className="text-muted font-sans font-semibold text-sm">Đang tải dữ liệu bản đồ...</div>
        ) : (
          <svg className="w-full h-full" viewBox="0 0 600 520" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr-path" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M2 1L8 5L2 9" fill="none" stroke="var(--color-safe)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </marker>
              <filter id="glow-fire">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feComposite in="SourceGraphic" in2="blur" operator="over"/>
              </filter>
            </defs>
            {renderGridLines()}
            {renderEvacuationPath()}
            {renderNodes()}
          </svg>
        )}
      </div>
    </div>
  );
}
