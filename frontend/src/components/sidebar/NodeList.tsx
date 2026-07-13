import { useFireStore } from '../../store/useFireStore';

export default function NodeList() {
  const { nodes, fireStatus, selectedNode, setSelectedNode } = useFireStore();
  
  const nodeIds = Object.keys(nodes).map(Number).sort((a, b) => a - b);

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

  const StatusBadge = ({ status }: { status: string }) => {
    switch(status) {
      case 'fire': return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-orange-100 text-fire blink-dot">CHÁY</span>;
      case 'critical': return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-red-100 text-critical blink-dot">NGUY HIỂM</span>;
      case 'warn': return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-yellow-100 text-warn">CẢNH BÁO</span>;
      case 'safe': return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-emerald-50 text-safe">AN TOÀN</span>;
      case 'dead': return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-slate-100 text-muted">MẤT KẾT NỐI</span>;
      default: return <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-slate-100 text-muted">---</span>;
    }
  };

  return (
    <div className="bg-panel border-r border-border1 flex flex-col overflow-hidden h-full">
      <div className="font-sans text-xs font-bold tracking-widest text-muted uppercase px-4 py-3 border-b border-border1 bg-bg2">
        Danh sách nodes
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {nodeIds.length === 0 ? (
          <div className="text-[13px] font-semibold text-muted text-center py-10">Đang kết nối...</div>
        ) : (
          nodeIds.map(id => {
            const p = nodes[id];
            const s = getNodeStatus(id);
            const isSelected = selectedNode === id;
            
            let bgClass = "hover:bg-bg2 border-l-4 border-transparent";
            let textClass = "text-accent";
            
            if (isSelected) bgClass = "bg-sky-50 border-accent";
            if (s === 'fire' || s === 'critical') {
              bgClass = "bg-orange-50 border-fire";
              textClass = "text-fire";
            }
            if (s === 'dead') {
              bgClass = "opacity-60 grayscale hover:bg-bg2 border-transparent";
              textClass = "text-muted";
            }

            return (
              <div 
                key={id}
                onClick={() => setSelectedNode(id)}
                className={`flex items-center gap-3 px-4 py-3 border-b border-bg2 cursor-pointer transition-colors ${bgClass}`}
              >
                <span className={`font-sans text-[15px] font-bold min-w-[28px] text-right ${textClass}`}>
                  #{id}
                </span>
                <div className="flex-1">
                  <div className="text-[14px] font-bold text-textMain">{p.temperature?.toFixed(1) || '—'}°C</div>
                  <div className="text-[11px] font-medium text-muted mt-0.5">
                    Khói: {p.smoke?.toFixed(0) || '—'} ppm | Pin: {p.battery ?? '—'}%
                  </div>
                </div>
                <StatusBadge status={s} />
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 border-t border-border1 flex flex-col gap-2 bg-panel">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
          <div className="w-2.5 h-2.5 rounded-full bg-safe shrink-0"></div>An toàn
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
          <div className="w-2.5 h-2.5 rounded-full bg-warn shrink-0"></div>Cảnh báo
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
          <div className="w-2.5 h-2.5 rounded-full bg-fire shrink-0"></div>Đang cháy
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
          <div className="w-2.5 h-2.5 rounded-full bg-border2 shrink-0"></div>Mất kết nối
        </div>
      </div>
    </div>
  );
}
