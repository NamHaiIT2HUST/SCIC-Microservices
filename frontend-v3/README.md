# SCIC FireGuard Monitor — Frontend v3

Giao diện giám sát hoả hoạn & sơ tán real-time cho hệ thống **Dynamic Fire Escape** (SCIC 2026). Đây là bản nâng cấp của `frontend` / `frontend-v2`, giữ tinh thần dark glassmorphism xanh dương/cyan nhưng bổ sung real-time WebSocket, nhật ký sự kiện, biểu đồ cảm biến và trang sơ đồ tòa nhà.

## Kiến trúc & quyết định thiết kế

- **Không hard-code backend.** Toàn bộ request REST/WebSocket đi qua `src/lib/apiClient.ts` và `src/lib/socket.ts`, đọc base URL từ biến môi trường (`VITE_API_BASE_URL`, `VITE_WS_URL` trong `.env`). Mặc định trỏ thẳng vào **server-sic (Rust engine, port 8080)** vì đó là service duy nhất hiện có đủ `/api/fire/status`, `/api/evacuate/*`, `/api/building/graph` và WebSocket `/ws` thật. Khi `api-gateway` (Go) được hoàn thiện để proxy đầy đủ các route này, chỉ cần đổi giá trị trong `.env` — không phải sửa code React.
- **Real-time qua WebSocket**, có polling REST (`/api/status` mỗi 3s) làm phương án dự phòng tự động khi WebSocket rớt kết nối (xem `src/hooks/useRealtimeFeed.ts`). `/api/fire/status` và `/api/evacuate/all` (dữ liệu "toàn cục") vẫn được làm mới định kỳ song song vì WebSocket chỉ đẩy payload của từng node đơn lẻ.
- **Chế độ Mock Data** (nút trên Header) tự sinh dữ liệu giả lập đúng bố cục tòa nhà thật (lưới suy ra từ `building_graph.json`, lối ra 5/10/15/20) để demo giao diện khi chưa bật backend.
- **Bản đồ tòa nhà tự thích nghi** với `/api/building/graph` thay vì hardcode lưới 5×4 — nếu cấu trúc tòa nhà thay đổi, giao diện tự vẽ lại (xem `src/lib/layout.ts`).
- **Lịch sử / Nhật ký** (`/logs`) hiển thị biểu đồ nhiệt độ-khói và nhật ký chuyển trạng thái được **thu thập ngay trong phiên làm việc hiện tại** (không phải toàn bộ lịch sử DB), vì backend hiện chưa có endpoint truy vấn lịch sử theo khoảng thời gian.

## Chạy dự án

```bash
npm install
cp .env.example .env   # chỉnh lại VITE_API_BASE_URL / VITE_WS_URL nếu cần
npm run dev
```

Mặc định chạy tại `http://localhost:5173`. Nếu chưa bật `server-sic`, bật **"Bật Mock Data"** trên Header để xem giao diện hoạt động với dữ liệu giả lập.

### Các lệnh khác

```bash
npm run build     # tsc -b && vite build
npm run lint      # oxlint
npm run preview   # xem thử bản build
```

## Cấu trúc thư mục

```
src/
├── lib/            # apiClient (REST), socket (WebSocket + reconnect), layout, dijkstra (mock), mock, constants
├── store/          # Zustand store duy nhất (useFireStore)
├── hooks/          # useRealtimeFeed — điều phối REST/WS/mock
├── components/
│   ├── layout/     # SidebarNav, Header
│   ├── dashboard/  # BuildingMap, NodeList, NodeDetail, StatCards
│   ├── graph/      # GraphView (trang /graph)
│   ├── logs/       # SensorCharts, EventLogList (trang /logs)
│   └── common/     # ConnectionBadge
├── pages/          # Dashboard, GraphPage, Logs
├── styles/         # theme.css (tokens), layout.css (khung trang), components.css (chi tiết UI)
└── types/          # Kiểu dữ liệu dùng chung, khớp format JSON của server-sic
```
