import { AlertTriangle, ArrowRight, Battery, DoorOpen, Flame, MapPin, Thermometer, Wind } from 'lucide-react';
import { DEFAULT_THRESHOLDS, STATUS_META, riskColor } from '../../lib/constants';
import { useFireStore } from '../../store/useFireStore';

function clampPct(value: number, max: number) {
  return Math.max(4, Math.min(100, (value / max) * 100));
}

export default function NodeDetail() {
  const selectedNode = useFireStore((s) => s.selectedNode);
  const nodes = useFireStore((s) => s.nodes);
  const fireStatus = useFireStore((s) => s.fireStatus);
  const paths = useFireStore((s) => s.paths);
  const thresholds = DEFAULT_THRESHOLDS;

  if (!selectedNode) {
    return (
      <div className="sidebar right">
        <h2>Chi tiết Node</h2>
        <div className="detail-empty">
          <MapPin size={30} />
          <p>Chọn một node trên bản đồ hoặc danh sách bên trái để xem thông số chi tiết.</p>
        </div>
      </div>
    );
  }

  const node = nodes[selectedNode];
  const fire = fireStatus[selectedNode];
  const path = paths[selectedNode];
  const statusMeta = node ? STATUS_META[node.status] : undefined;

  return (
    <div className="sidebar right">
      <h2>Chi tiết Node</h2>

      <div className="card" style={{ padding: '18px' }}>
        <div className="detail-header">
          <h3>Node {selectedNode}</h3>
          {statusMeta && (
            <span className="status-badge" style={{ borderColor: statusMeta.color, color: statusMeta.color }}>
              {statusMeta.label}
            </span>
          )}
        </div>

        {!node ? (
          <p style={{ color: 'var(--text-tertiary)', marginTop: '14px', fontSize: '0.85rem' }}>
            Chưa nhận được dữ liệu cảm biến cho node này.
          </p>
        ) : (
          <>
            <div className="metric-row">
              <div className="metric-label">
                <span><Thermometer size={13} /> Nhiệt độ</span>
                <span className="metric-value">{node.temperature.toFixed(1)}°C</span>
              </div>
              <div className="metric-bar-track">
                <div
                  className="metric-bar-fill"
                  style={{
                    width: `${clampPct(node.temperature, thresholds.temperature * 1.4)}%`,
                    background: node.temperature >= thresholds.temperature ? 'var(--status-danger)' : 'var(--accent-blue)',
                  }}
                />
              </div>
            </div>

            <div className="metric-row">
              <div className="metric-label">
                <span><Wind size={13} /> Khói / Gas</span>
                <span className="metric-value">{node.smoke.toFixed(0)} ppm</span>
              </div>
              <div className="metric-bar-track">
                <div
                  className="metric-bar-fill"
                  style={{
                    width: `${clampPct(node.smoke, thresholds.smoke * 1.4)}%`,
                    background: node.smoke >= thresholds.smoke ? 'var(--status-danger)' : 'var(--accent-cyan)',
                  }}
                />
              </div>
            </div>

            <div className="metric-row">
              <div className="metric-label">
                <span><Battery size={13} /> Pin</span>
                <span className="metric-value">{node.battery}%</span>
              </div>
              <div className="metric-bar-track">
                <div
                  className="metric-bar-fill"
                  style={{
                    width: `${clampPct(node.battery, 100)}%`,
                    background: node.battery < 20 ? 'var(--status-warning)' : 'var(--status-normal)',
                  }}
                />
              </div>
            </div>

            <div className="metric-row">
              <div className="metric-label">
                <span><Flame size={13} /> Cảm biến lửa</span>
                <span className="metric-value" style={{ color: node.flame ? 'var(--status-danger)' : 'var(--status-normal)' }}>
                  {node.flame ? 'PHÁT HIỆN' : 'Không'}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {fire && (
        <div className="card" style={{ padding: '18px' }}>
          <div className="metric-label" style={{ marginBottom: '8px' }}>
            <span><AlertTriangle size={13} /> Đánh giá rủi ro AI</span>
            <span className="metric-value" style={{ color: riskColor(fire.risk_level) }}>{fire.risk_level}</span>
          </div>
          <div className="metric-row" style={{ paddingTop: 0 }}>
            <div className="metric-label">
              <span>Xác suất cháy</span>
              <span className="metric-value">{(fire.fire_probability * 100).toFixed(0)}%</span>
            </div>
            <div className="metric-bar-track">
              <div className="metric-bar-fill" style={{ width: `${fire.fire_probability * 100}%`, background: 'var(--status-danger)' }} />
            </div>
          </div>
        </div>
      )}

      {path?.path && (
        <div className="evac-path-box">
          <div className="metric-label">
            <span><DoorOpen size={13} /> Lối thoát gần nhất</span>
            <span className="metric-value">Cửa {path.exit_node} · trọng số {path.total_weight}</span>
          </div>
          <div className="path-chain">
            {path.path.map((id, i) => (
              <span key={`${id}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="node-pill">{id}</span>
                {i < path.path.length - 1 && <ArrowRight size={12} color="var(--status-normal)" />}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
