# Kịch bản Demo Bike Rental (5–7 phút)

## Chuẩn bị trước khi trình bày (30 giây)
- **URL chạy local / đã deploy:**
  - Trang khách hàng: `http://localhost:8081` *(hoặc link Vercel / Render)*
  - Cổng quản trị riêng: `http://localhost:8081/admin` *(hoặc `<link>/admin`)*
  - Health API: `http://localhost:4000/health` (`{"status":"ok"}`)
- **Tài khoản dùng khi demo:**
  - Khách hàng: `demo1@bike.example` / `Demo12345!`
  - Quản trị viên: `admin@bike.example` / `Admin12345!`
- **Dữ liệu sẵn có:** `33` mẫu xe (`21` xe tự đạp + `12` xe trợ lực điện), `156` xe hoạt động tại `6` trạm trung tâm TP.HCM, `4` mã ưu đãi (`XANH20`, `WEEKEND4H`, `STUDENT30`, `EBIKE15`).

---

## Diễn biến demo chuẩn 6 phút (nằm gọn 5–7 phút)

### 1. Tổng quan & Tìm xe thông minh (`0:00 – 1:15`)
- **Mở Trang chủ (`/`):** Giới thiệu kiến trúc Expo Web + React Native dùng chung codebase với Backend Express + Prisma SQLite, số liệu thực (`156+` xe, `6` trạm TP.HCM, giá từ `15.000 đ/giờ`).
- **Chọn `Xe trợ lực điện` → bấm `Tìm xe đạp` (hoặc vào `/models`):**
  - Cho thấy bộ lọc `Tất cả xe` · `Xe tự đạp (21 mẫu)` · `Xe trợ lực điện (12 mẫu)`.
  - Bấm **`So sánh`** trên 2 mẫu xe → mở modal **`So sánh chi tiết`** đối chiếu giá, pin, tiện ích → bấm `Bỏ chọn`.
  - Mở **`Bộ lọc` (nâng cao):** lọc nhanh theo gói thuê (`Gói 4 giờ -15%`), kích thước/chiều cao, đánh giá (`Từ 4.5★`), thương hiệu → bấm **`Xóa lọc`** để quay về danh sách đầy đủ.

### 2. Bản đồ trạm & Chi tiết xe (`1:15 – 2:15`)
- **Chuyển sang tab `Trạm xe` (`/stations`):**
  - Chỉ vào bản đồ Leaflet tương tác hiển thị 6 trạm TP.HCM (`Bến Bạch Đằng`, `Thảo Cầm Viên`, `Tao Đàn`, `Bến Nhà Rồng`, `Gia Định`, `Phú Mỹ Hưng`) và thử bấm `Tìm trạm gần tôi` / chuyển chế độ `Bản đồ & Thẻ | Bản đồ | Danh sách`.
  - Mở chi tiết một trạm (`Xem trạm và xe`) → bấm **`Lọc xe tại trạm này`**.
- **Mở 1 mẫu xe trợ lực điện (`Xem xe ...`):**
  - Chỉ ra bố cục 2 cột trên desktop: ảnh xe + `Thông số kỹ thuật` + `Trạm hiện có` bên trái; `Đơn giá thuê`, bảng giá `1 giờ / 4 giờ (-15%) / 1 ngày (-25%)` và đánh giá khách hàng bên phải.

### 3. Luồng Thuê xe hoàn chỉnh: Mã ưu đãi → Nhận → Gia hạn → Trả khác trạm → Đánh giá (`2:15 – 4:00`)
- Bấm **`Chọn giờ thuê`** → đăng nhập nhanh bằng tài khoản mẫu **`demo1@bike.example`**.
- Trên màn hình **Đặt thuê (`Booking`):**
  - Chọn mã **`EBIKE15 (-15%)`** (hoặc `XANH20 (-20%)`) → bấm **`Kiểm tra lịch và giá`** → chỉ rõ phần tạm tính, giảm giá và tổng tiền được chốt từ server.
  - Bấm **`Xem xác nhận đặt thuê`** → **`Xác nhận đặt xe mô phỏng`** (nhấn mạnh transaction SQLite Serializable chống trùng lịch khi đặt đồng thời).
- Trên màn hình **Chi tiết đơn (`RentalDetail`):**
  - Bấm **`Nhận xe mô phỏng`** (chỉ nhận được trong cửa sổ từ 15 phút trước giờ bắt đầu và chặn nếu trùng lịch trước đó).
  - Kéo xuống mục **`Gia hạn thêm thời gian thuê`** → chọn `+1 giờ` → bấm **`Xác nhận gia hạn +1 giờ`** (giải thích hệ thống kiểm tra xung đột lịch kế tiếp trước khi gia hạn).
  - Chọn **trạm trả khác trạm nhận** (ví dụ nhận ở `Bến Bạch Đằng`, trả ở `Thảo Cầm Viên`) → bấm **`Trả xe và thanh toán mô phỏng`** → xác nhận `Đã thanh toán mô phỏng` và xe chuyển trạm thực tế.
  - Gửi **Đánh giá 5★** cho chuyến đi vừa hoàn tất → quay lại chi tiết mẫu xe chứng minh đánh giá thật đã hiển thị (và nhấn mạnh đơn chưa `COMPLETED` sẽ bị chặn `409`).
- *(Điểm cộng nếu còn 15 giây):* Mở tab **`Đơn thuê`** → sang **`Lịch sử`** để cho thấy bộ lọc `Tất cả / Hoàn thành / Đã hủy` và phân trang.

### 4. Tư vấn AI (`4:00 – 4:40`)
- Mở **`Tư vấn AI` (`/advice`):**
  - Bấm chip hỏi nhanh **`Bảng giá thuê xe`** hoặc **`6 trạm xe TP.HCM`** để xem giải đáp ngay lập tức.
  - Gõ/chọn **`Xe trợ lực điện`** → AI phân tích nhu cầu, lọc đúng xe còn trống theo ngân sách và trả kèm thẻ xe bấm xem/đặt trực tiếp.

### 5. Luồng Đối tác & Cổng Quản trị `/admin` (`4:40 – 6:10`)
- **Trang Khách hàng (`/partner`):**
  - Nhập nhanh 1 hồ sơ **Chủ xe ký gửi** (tên + SĐT + chọn thương hiệu/dòng xe) → bấm **`Đăng ký ký gửi xe cho thuê`**.
  - Chỉ rõ hồ sơ lưu xuống SQLite với badge **`ĐANG THẨM ĐỊNH`**.
- **Chuyển sang Cổng Quản trị riêng (`/admin`):**
  - Đăng nhập bằng **`admin@bike.example` / `Admin12345!`** (lưu ý: tài khoản khách `demo1` mở `/admin` sẽ bị chặn quyền `403`).
  - Lướt nhanh tab **`Tổng quan`** (doanh thu mô phỏng, tỷ lệ xe `Sẵn sàng / Bảo trì` tại 6 trạm) và tab **`Đội xe`** (thử bật/tắt `Bảo trì` một xe rảnh).
  - Mở tab **`Đối tác`** → bấm **`Duyệt hồ sơ`** trên hồ sơ vừa gửi → chỉ ngay thông báo **`Đã kích hoạt xe PRT-<id>`** đưa xe thật vào đội xe đang hoạt động.
- **Quay lại `/partner` phía Khách hàng:**
  - Tải lại / chuyển tab → hồ sơ tự cập nhật thành **`ĐÃ DUYỆT`** (màu xanh) kèm thông báo xe `PRT-<id>` đã lên hệ thống.

### 6. Chốt & Kiểm chứng kỹ thuật (`6:10 – 6:30`)
- Mở terminal hoặc báo cáo kiểm thử:
  - `npm test` (`backend`): **`9/9` test nghiệp vụ pass** (concurrency double-booking, early pickup guard, coupon, extend, cross-station return, review, partner activation, Admin RBAC `403/200`).
  - Playwright E2E (`web-check.mjs` & `verify-all-flows.mjs`): pass toàn bộ luồng trên cả desktop (`1440px`) và mobile (`390px`), không tràn ngang (`0` overflow), không lỗi console/runtime.

---

## Lưu ý nhanh để demo không bị vấp
- Không dùng các đơn `BOOKED` cũ từ lần seed trước nếu đã quá hạn nhận xe 30 phút — luôn tạo đơn mới trong Bước 3 để `Nhận xe mô phỏng` hoạt động ngay.
- Nếu trình diễn trên link Render gói Free, truy cập `/health` trước buổi demo 1 phút để đánh thức server tránh độ trễ cold-start 30 giây.
- Thanh toán (`SIMULATED_PAID`) và định vị/khóa QR ở phiên bản này là luồng mô phỏng phục vụ đồ án, không thu tiền thật.
