export const STATUS_META: Record<number, { label: string; color: string }> = {
  0: { label: 'Bình thường', color: 'var(--status-normal)' },
  1: { label: 'Cảnh báo', color: 'var(--status-warning)' },
  2: { label: 'Đang cháy', color: 'var(--status-danger)' },
  3: { label: 'Mất kết nối', color: 'var(--text-secondary)' },
};

export function riskColor(riskLevel: string | undefined): string {
  switch ((riskLevel ?? '').toLowerCase()) {
    case 'critical':
      return 'var(--status-danger)';
    case 'high':
      return 'var(--status-danger)';
    case 'medium':
      return 'var(--status-warning)';
    case 'low':
      return 'var(--status-normal)';
    case 'safe':
      return 'var(--status-normal)';
    default:
      return 'var(--text-secondary)';
  }
}

// Nguong co dinh dung de to mau thanh do trong NodeDetail (khong con la
// tinh nang "cai dat" cho nguoi dung chinh nua).
export const DEFAULT_THRESHOLDS = {
  temperature: 70,
  smoke: 600,
};

export const STORAGE_KEYS = {
  mockMode: 'scic.fireguard.mockMode',
};

export const HISTORY_MAX_POINTS = 120;
export const EVENT_LOG_MAX_ITEMS = 200;
export const POLL_INTERVAL_MS = 3000;
