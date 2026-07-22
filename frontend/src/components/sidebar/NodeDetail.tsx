import { useFireStore } from '../../store/useFireStore';
import { ShieldAlert, Flame, Power, Thermometer } from 'lucide-react';
import { EXITS } from '../../config/mapConfig';

export default function NodeDetail() {
  const { nodes, fireStatus, paths, selectedNode, isConnected } = useFireStore();

  if (!selectedNode) {
    return (
      <div className="bg-panel border-l border-border1 flex flex-col h-full min-h-0">
        <div className="font-sans text-xs font-bold tracking-widest text-muted uppercase px-4 py-3 border-b border-border1 bg-bg2">
          Chi tiết node
        </div>
        <div className="flex-1 p-5 flex items-center justify-center">
          <span className="text-[13px] font-semibold text-muted text-center">Chọn một node để xem chi tiết</span>
        </div>
      </div>
    );
  }

  const p = nodes[selectedNode];
  const fs = fireStatus[selectedNode];
  const pt = paths[selectedNode];
  
  if (!p) return null;

  const isDead = p.status === 3;
  const isFire = fs?.is_fire || fs?.risk_level === 'Critical';

  return (
    <div className="bg-panel border-l border-border1 flex flex-col h-full min-h-0">
      <div className="font-sans text-xs font-bold tracking-widest text-muted uppercase px-4 py-3 border-b border-border1 bg-bg2">
        Chi tiết node
      </div>

      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
        <div className="text-[11px] font-bold text-muted tracking-widest uppercase mb-4 flex items-center gap-2">
          {isFire ? <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-red-100 text-critical">NGUY HIỂM</span> : 
           isDead ? <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-slate-100 text-muted">MẤT KẾT NỐI</span> :
           <span className="text-[10px] font-bold px-1.5 py-1 rounded-md uppercase bg-emerald-50 text-safe">AN TOÀN</span>}
          {EXITS.has(selectedNode) ? '🚪 LỐI THOÁT HIỂM' : 'NODE CẢM BIẾN'}
        </div>
        
        <div className="font-cond text-4xl font-bold text-accent leading-none mb-6">
          #{selectedNode.toString().padStart(2, '0')}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-bg2 border border-border1 rounded-xl p-3 transition-transform hover:-translate-y-0.5">
            <div className="text-[10px] font-bold text-muted uppercase mb-1.5">Nhiệt độ</div>
            <div className={`font-sans text-xl font-bold ${p.temperature > 60 ? 'text-critical' : p.temperature > 45 ? 'text-warn' : 'text-safe'}`}>
              {p.temperature?.toFixed(1) || '—'}°C
            </div>
          </div>
          <div className="bg-bg2 border border-border1 rounded-xl p-3 transition-transform hover:-translate-y-0.5" title="Giá trị ADC thô từ cảm biến MQ-2 (0-4095)">
            <div className="text-[10px] font-bold text-muted uppercase mb-1.5">Khói</div>
            <div className={`font-sans text-xl font-bold ${p.smoke > 1000 ? 'text-critical' : p.smoke > 700 ? 'text-warn' : 'text-safe'}`}>
              {p.smoke?.toFixed(0) || '—'} ADC
            </div>
          </div>
          <div className="bg-bg2 border border-border1 rounded-xl p-3 transition-transform hover:-translate-y-0.5">
            <div className="text-[10px] font-bold text-muted uppercase mb-1.5">Pin thiết bị</div>
            <div className={`font-sans text-xl font-bold ${p.battery < 20 ? 'text-critical' : 'text-safe'}`}>
              {p.battery ?? '—'}%
            </div>
          </div>
          <div className="bg-bg2 border border-border1 rounded-xl p-3 transition-transform hover:-translate-y-0.5">
            <div className="text-[10px] font-bold text-muted uppercase mb-1.5">Cảm biến Lửa</div>
            <div className={`font-sans text-xl font-bold ${p.flame ? 'text-critical' : 'text-safe'}`}>
              {p.flame ? '🔥 CÓ LỬA' : 'An toàn'}
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-[11px] font-semibold text-muted mb-1.5">
            <span>Nhiệt độ</span>
            <span>{p.temperature?.toFixed(1)} / 100°C</span>
          </div>
          <div className="h-1.5 bg-bg3 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-accent to-fire"
              style={{ width: `${Math.min(p.temperature || 0, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-[11px] font-semibold text-muted mb-1.5">
            <span>Khói</span>
            <span>{p.smoke?.toFixed(0)} / 4095 ADC</span>
          </div>
          <div className="h-1.5 bg-bg3 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-muted to-warn"
              style={{ width: `${Math.min((p.smoke || 0) / 40.95, 100)}%` }}
            ></div>
          </div>
        </div>

        {fs && (
          <>
            <div className="mb-4 mt-6">
              <div className="flex justify-between text-[11px] font-semibold text-muted mb-1.5">
                <span>Xác suất cháy (AI)</span>
                <span>{(fs.fire_probability * 100).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-bg3 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-safe to-critical"
                  style={{ width: `${fs.fire_probability * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="mb-2 mt-2">
              <div className="flex justify-between text-[11px] font-semibold text-muted mb-1.5">
                <span>Mức độ nguy hiểm</span>
                <span className={`font-bold ${isFire ? 'text-critical' : fs.risk_level === 'High' ? 'text-warn' : 'text-safe'}`}>
                  {fs.risk_level === 'Critical' ? 'Nguy kịch' : fs.risk_level === 'High' ? 'Cao' : fs.risk_level === 'Medium' ? 'Trung bình' : fs.risk_level === 'Low' ? 'Thấp' : 'An toàn'}
                </span>
              </div>
            </div>
          </>
        )}

        <div className="font-sans text-[11px] font-medium text-muted my-4 border-t border-border1 pt-3">
          Trạng thái mã: {p.status} &nbsp;|&nbsp; ID: {p.node_id} &nbsp;|&nbsp; Cập nhật: {new Date(p.timestamp).toLocaleTimeString('vi')}
        </div>

        <div className="mt-5">
          <div className="font-sans font-bold text-xs text-textMain uppercase mb-2.5">
            Lộ trình thoát hiểm gợi ý
          </div>
          {pt && pt.path && pt.path.length > 0 ? (
            <>
              <div className="flex items-center flex-wrap gap-1.5 p-3 bg-bg2 border border-border1 rounded-xl">
                {pt.path.map((n, i) => {
                  const isExit = EXITS.has(n);
                  return (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className={`font-sans font-bold text-[13px] px-2.5 py-1 rounded-md border ${
                        isExit 
                          ? 'bg-emerald-50 border-emerald-200 text-safe' 
                          : 'bg-panel border-border1 text-textMain'
                      }`}>
                        {n}
                      </span>
                      {i < pt.path.length - 1 && <span className="text-muted text-xs">›</span>}
                    </div>
                  );
                })}
              </div>
              <div className="font-sans text-[11px] font-medium text-muted mt-2">
                Khoảng cách/Trọng số: {pt.total_weight.toFixed(2)} | Lối ra: #{pt.exit_node}
              </div>
            </>
          ) : (
            <div className="text-[12px] text-muted py-5 text-center">Đường đi không khả dụng</div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 px-5 py-3 border-t border-border1 bg-panel font-sans font-semibold text-[11px] text-muted">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-safe shadow-[0_0_6px_rgba(5,150,105,0.4)] pulse-dot' : 'bg-critical'}`}></div>
        <span>{isConnected ? 'HTTP Polling — LIVE' : 'Mất kết nối — đang thử lại...'}</span>
      </div>
    </div>
  );
}
