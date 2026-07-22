import type { NodeData, FireStatus } from '../store/useFireStore';

export type NodeStatusType = 'fire' | 'critical' | 'warn' | 'safe' | 'dead' | 'unknown';

/**
 * Xác định trạng thái hiển thị của một node dựa trên dữ liệu cảm biến và AI fire detection.
 *
 * Thứ tự ưu tiên:
 *  1. Không có dữ liệu → 'unknown'
 *  2. status=3 (DEAD)    → 'dead'
 *  3. status=2 (FIRE)    → 'fire'   ← BUG-05 fix
 *  4. status=1 (WARNING) → 'warn'   ← BUG-05 fix
 *  5. AI xác nhận cháy   → 'fire'
 *  6. AI mức Critical    → 'critical'
 *  7. AI mức High        → 'warn'
 *  8. Còn lại            → 'safe'
 *
 * Backend status codes (device-manager/models/node.go):
 *   0 = ALIVE, 1 = WARNING, 2 = FIRE, 3 = DEAD
 */
export function getNodeStatus(
  id: number,
  nodes: Record<number, NodeData>,
  fireStatus: Record<number, FireStatus>
): NodeStatusType {
  const p = nodes[id];
  const fs = fireStatus[id];

  if (!p) return 'unknown';
  if (p.status === 3) return 'dead';
  if (p.status === 2) return 'fire';
  if (p.status === 1) return 'warn';
  if (fs && fs.is_fire) return 'fire';
  if (fs && fs.risk_level === 'Critical') return 'critical';
  if (fs && fs.risk_level === 'High') return 'warn';
  return 'safe';
}
