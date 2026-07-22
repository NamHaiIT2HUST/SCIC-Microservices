import { Radio, RadioTower, TestTubeDiagonal, WifiOff } from 'lucide-react';
import type { ConnectionMode } from '../../types';

const META: Record<ConnectionMode, { label: string; icon: typeof Radio }> = {
  websocket: { label: 'Real-time (WebSocket)', icon: RadioTower },
  polling: { label: 'Đang polling REST', icon: Radio },
  mock: { label: 'Dữ liệu giả lập', icon: TestTubeDiagonal },
  offline: { label: 'Mất kết nối', icon: WifiOff },
};

export default function ConnectionBadge({ mode }: { mode: ConnectionMode }) {
  const { label, icon: Icon } = META[mode];
  return (
    <div className={`status-badge mode-${mode}`}>
      <span className="dot" />
      <Icon size={13} />
      {label}
    </div>
  );
}
