# 🚀 HƯỚNG DẪN SETUP & CHẠY HỆ THỐNG FIRE GUARD (SCIC 2026)

Tài liệu này dành cho các thành viên trong team để setup môi trường, cắm mạch và chạy thử hệ thống Fire Guard (ReactJS + Rust + ESP32 + MQTT) từ con số 0.

---

## 🛠️ PHẦN 1: SETUP PHẦN CỨNG (MẠCH ESP32)

Do mạch sử dụng nhiều cảm biến hút dòng điện cao, bắt buộc phải dùng **Breadboard** để chia nguồn từ ESP32. **Tuyệt đối không cắm gộp quá nhiều module vào cùng 1 chân 3.3V**.

### Sơ Đồ Chân Cắm (Pinout)

**1. Màn hình LCD TFT 2.2" (ILI9341):**
*   **VCC** ➜ **VIN (hoặc 5V)** (Bắt buộc dùng 5V để đèn nền đủ sáng, không cắm 3.3V).
*   **GND** ➜ **GND**
*   **CS** ➜ **D5** | **RESET** ➜ **D4** | **DC** ➜ **D2**
*   **MOSI (SDI)** ➜ **D23** | **SCK** ➜ **D18** | **MISO (SDO)** ➜ **D19**
*   **LED (BL)** ➜ **3.3V** (Cắm thẳng 3.3V để sáng tối đa).

**2. Cảm biến Khói / Gas (MQ-2):**
*   **VCC** ➜ **VIN (hoặc 5V)** (Dây mayso hút 150mA, bắt buộc cắm 5V).
*   **GND** ➜ **GND**
*   **A0 (Analog)** ➜ **D35** (Chân D0 bỏ trống).

**3. Cảm biến Lửa (Flame Sensor):**
*   **VCC** ➜ **3.3V**
*   **GND** ➜ **GND**
*   **D0 (Digital)** ➜ **D17** (Có thể in là **TX2** trên mạch).

**4. Cảm biến Nhiệt Độ (DS18B20):**
*   **VCC** ➜ **3.3V**
*   **GND** ➜ **GND**
*   **DATA** ➜ **D16** (Có thể in là **RX2** trên mạch).

> **Lưu ý ESP32 Firmware:** Mở VS Code (thư mục `esp32v2`), ấn nút **Build & Flash (Tia chớp)** để nạp code. Cắm điện là ESP32 tự động bắt WiFi và gửi MQTT.

---

## 💻 PHẦN 2: NHỮNG THỨ CẦN SỬA TRƯỚC KHI CHẠY (QUAN TRỌNG)

Khi mang source code sang máy tính khác (laptop của thành viên khác để demo), bạn **bắt buộc** phải thay đổi IP Mạng LAN và IP MQTT.

**Bước 1: Sửa IP WiFi trên Code ESP32**
1. Mở file: `esp32v2/src/wifi_manager/wifi_manager.c` (hoặc file cấu hình WiFi tương ứng).
2. Sửa lại tên mạng (`WIFI_SSID`) và mật khẩu (`WIFI_PASS`) khớp với mạng WiFi của chỗ demo.

**Bước 2: Sửa IP của MQTT Broker trên ESP32**
1. Mở file: `esp32v2/src/mqtt/f5_mqtt.c`.
2. Tìm dòng khai báo địa chỉ MQTT, đổi thành địa chỉ IP Mạng LAN của cái Laptop đang chạy Server Rust. (Ví dụ: `192.168.1.xxx`).
*Mẹo lấy IP Laptop: Mở Terminal Windows gõ `ipconfig`, tìm dòng `IPv4 Address`.*

**Bước 3: Sửa file `.env` của Server Rust**
1. Mở file: `server-sic/backend/.env`.
2. Tìm dòng `MQTT_BROKER=192.168.1.xxx`. Sửa cái IP này thành IP của máy Laptop chạy Server, hoặc để `localhost` (nếu dùng MQTT nội bộ trong Docker). **Khuyến nghị:** Nếu chạy dịch vụ Mosquitto gốc trên Windows thì để `192.168.1.xxx`. Nếu dùng Mosquitto của Docker thì để `localhost`.

---

## 🚀 PHẦN 3: THỨ TỰ KHỞI ĐỘNG HỆ THỐNG CÁC KIỂU

Hệ thống bao gồm 3 thành phần chính. Phải khởi động theo đúng thứ tự sau:

### 1. Khởi động Cơ Sở Dữ Liệu & MQTT (Docker)
Mở Terminal, trỏ vào thư mục chứa file `docker-compose.yml` (ví dụ `SCIC-Microservices/infrastructure`), chạy lệnh:
```bash
docker-compose up -d scic_postgres scic_mosquitto
```
*Lệnh này sẽ bật Database PostgreSQL và MQTT Broker ngầm.*

### 2. Khởi động Server Backend (Rust AI Model)
Mở một Terminal mới (Terminal 2), trỏ vào thư mục `server-sic/backend`:
```bash
cargo run
```
*Bạn sẽ thấy log `Server running at http://0.0.0.0:5000` và `Connected to MQTT`. Backend đã sẵn sàng hứng data từ ESP32.*

### 3. Khởi động Giao diện Web (ReactJS)
Mở một Terminal mới (Terminal 3), trỏ vào thư mục `server-sic/react-ui` (hoặc thư mục frontend):
```bash
npm run dev
```
*Vào trình duyệt gõ `http://localhost:5173` để xem bản đồ toà nhà.*

---

## 🔥 PHẦN 4: HƯỚNG DẪN DEMO CHO KHẢO THÍ / BAN GIÁM KHẢO

Kịch bản Demo chuẩn nhất ăn trọn điểm:

1. **Trạng thái an toàn:**
   - Chỉ vào Web: Hệ thống báo AN TOÀN màu xanh.
   - Chỉ vào Mạch: Màn hình LCD tắt đen (Tự động ngủ đông tiết kiệm pin cực xịn).

2. **Kích hoạt Báo Cháy:**
   - Dùng bật lửa xẹt lửa trước cảm biến Flame (hoặc xì hơi gas vào MQ-2).
   - Ngay lập tức (**Real-time**): Web nháy chớp Đỏ 🚨, vẽ ra đường màu xanh thoát hiểm (Thuật toán Dijkstra).
   - Chỉ vào Mạch: Màn hình LCD bừng sáng lên, hiện chữ `EVACUATE EAST` màu đỏ! (Khẳng định tính hai chiều của MQTT).

3. **Huỷ Báo Cháy:**
   - Tắt lửa. Quạt bay khói.
   - 3 giây sau: Web xanh trở lại, đường sơ tán biến mất. Màn hình LCD tự động tắt ngúm (Chuyển về trạng thái ngủ).

🎉 **Chúc anh em Dev, Demo mượt mà và ẵm giải cao nhé!**
