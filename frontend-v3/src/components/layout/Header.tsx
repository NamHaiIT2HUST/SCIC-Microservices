import { Activity, ShieldAlert, ShieldCheck, TestTubeDiagonal } from 'lucide-react';
import { useFireStore } from '../../store/useFireStore';
import ConnectionBadge from '../common/ConnectionBadge';

export default function Header() {
  const hasGlobalFire = useFireStore((s) => s.hasGlobalFire);
  const connectionMode = useFireStore((s) => s.connectionMode);
  const isMockMode = useFireStore((s) => s.isMockMode);
  const toggleMockMode = useFireStore((s) => s.toggleMockMode);

  return (
    <header className="header">
      <div className="header-title">
        <span className="logo-badge">
          <Activity size={18} />
        </span>
        SCIC FireGuard Monitor
      </div>

      <div className="header-actions">
        <button
          onClick={toggleMockMode}
          className={`pill-button ${isMockMode ? 'active' : ''}`}
          title="Bật/tắt dữ liệu giả lập khi không có backend"
        >
          <TestTubeDiagonal size={14} />
          {isMockMode ? 'Đang dùng Mock' : 'Bật Mock Data'}
        </button>

        <div className={`status-badge ${hasGlobalFire ? 'fire-danger' : 'fire-safe'}`}>
          {hasGlobalFire ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
          {hasGlobalFire ? 'Nguy hiểm' : 'An toàn'}
        </div>

        <ConnectionBadge mode={connectionMode} />
      </div>
    </header>
  );
}
