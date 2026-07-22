// Cấu hình bản đồ tòa nhà — single source of truth
// Chỉ cần sửa file này khi thay đổi grid hoặc exit node

export const COLS = 5;
export const ROWS = 4;

// Layout SVG
export const SVG_PAD = 60;
export const NODE_R = 24;
export const NODE_SPACING_X = 120;
export const NODE_SPACING_Y = 100;

// Tính toán kích thước SVG tự động theo grid
// Đảm bảo cột cuối (col=COLS-1) không bị clip bởi viewBox
export const SVG_WIDTH =
  SVG_PAD + (COLS - 1) * NODE_SPACING_X + 40 + NODE_R + SVG_PAD;
// = 60 + 4×120 + 40 + 24 + 60 = 664

export const SVG_HEIGHT =
  SVG_PAD + (ROWS - 1) * NODE_SPACING_Y + 30 + NODE_R + SVG_PAD;
// = 60 + 3×100 + 30 + 24 + 60 = 474 → dùng 520 cho thoải mái
export const SVG_HEIGHT_PADDED = Math.max(SVG_HEIGHT, 520);

// Tập hợp node_id là lối thoát hiểm
// Cột cuối: 5, 10, 15, 20 (mỗi hàng 1 lối)
export const EXITS = new Set<number>([5, 10, 15, 20]);
