# 🏗️ SCIC Microservices

Đây là phân hệ Dịch vụ & Giao diện người dùng của dự án **Dynamic Fire Escape**. Phân hệ này chịu trách nhiệm thu thập lịch sử dữ liệu, cung cấp RESTful API và hiển thị bản đồ trực quan thời gian thực cho người dùng cuối.

## 📂 Cấu trúc thư mục

- **`/infrastructure`**: Chứa file `docker-compose.yml` để dựng các nền tảng dịch vụ lõi (PostgreSQL DB, Mosquitto MQTT Broker).
- **`/device-manager`** (Golang): Service quản lý thiết bị. Chịu trách nhiệm kết nối trực tiếp với PostgreSQL qua GORM, tự động khởi tạo bảng `payloads` và cung cấp API truy xuất dữ liệu cảm biến mới nhất từ lịch sử lưu trữ.
- **`/api-gateway`** (Golang + Fiber): Service cổng giao tiếp. Đóng vai trò là bức tường bảo vệ và định tuyến các luồng request từ Frontend vào bên trong các Service nội bộ. Nó kết nối qua `fiber.Get` tới Device Manager để tránh lỗi mất Header CORS ảo.
- **`/frontend`** (React + Vite): Giao diện hiển thị trực quan (Màu xanh Argon). Vẽ lưới tòa nhà (4x5 nodes) và liên tục làm mới dữ liệu từ API Gateway để cảnh báo cháy đỏ chót ngay lập tức khi xảy ra sự cố.
- **`/frontend-v3`** (React + Vite + WebSocket): Bản nâng cấp mới nhất — kết nối real-time qua WebSocket `/ws` của `server-sic` (có fallback polling REST), bản đồ tòa nhà tự sinh từ `/api/building/graph`, biểu đồ cảm biến, nhật ký sự kiện và chế độ Mock Data để demo không cần backend. Xem chi tiết tại `frontend-v3/README.md`.

## 🚀 Hướng dẫn khởi chạy

### 1. Khởi động Infrastructure (Database & MQTT)
Mở Terminal tại thư mục `infrastructure`:
```bash
docker-compose up -d
```
*(Nếu là lần đầu chạy hoặc có thay đổi cấu hình, hãy thêm cờ `--build`)*

### 2. Khởi động Device Manager
Mở Terminal tại thư mục `device-manager`:
```bash
go run main.go
```
*Service sẽ tự động quét cơ sở dữ liệu `fireguard_db` và chạy tại Port `3001`.*

### 3. Khởi động API Gateway
Mở Terminal tại thư mục `api-gateway`:
```bash
go run main.go
```
*Service sẽ gom luồng dữ liệu và mở đường hầm CORS an toàn cho React tại Port `8080`.*

### 4. Khởi động Giao diện Web React
Mở Terminal tại thư mục `frontend`:
```bash
npm run dev
```
*Giao diện sẽ có sẵn tại địa chỉ `http://localhost:5173`.*

---
**Lưu ý:** Để toàn bộ hệ thống nhảy số báo cháy, bạn **bắt buộc** phải chạy song song phân hệ Đầu não trung tâm **`server-sic`** (Rust Engine) ở thư mục bên ngoài để nó tính toán Dijkstra và nạp dữ liệu thật vào PostgreSQL!
