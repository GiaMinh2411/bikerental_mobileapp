# Bộ dữ liệu lịch sử vận hành mô phỏng

Đã bổ sung trực tiếp vào `backend/prisma/dev.db`, giữ lại dữ liệu cũ. Đây là dữ liệu giả lập cho học tập/demo, không phải khách hàng, doanh thu, đánh giá hoặc trạm kinh doanh thật.

## Quy mô đã tạo ngày 30/11/2026

| Thành phần | Tổng sau bổ sung |
|---|---:|
| Tài khoản | 1.504 |
| Loại xe | 12 |
| Mẫu xe | 60 |
| Xe vật lý | 648 |
| Trạm | 21 |
| Đơn thuê | 30.011 |
| Đánh giá | 8.012 |
| Lượt yêu thích | 3.753 |
| Mã ưu đãi | 4 |

Có 30.000 đơn mới từ 2021 đến 2026, lượng đơn tăng qua các năm, khoảng 7,6% đơn hủy. Chuyến hoàn thành có giờ nhận/trả và tiền thuê tương ứng. Khách được tạo trước lúc đặt, xe và trạm tồn tại trước chuyến, không trùng lịch một xe. Đánh giá có đủ 1–5 sao, chỉ thuộc chuyến hoàn thành của đúng người thuê. Dữ liệu lịch sử không tạo đơn ONGOING quá hạn làm khóa xe hiện tại.

Khách mới dùng tên Việt mô phỏng, email `history0001@bike.example` đến `history1500@bike.example`, không có số điện thoại thật. Mật khẩu demo `Demo12345!`. Tài khoản `history0001@bike.example` hiện có 19 đơn để xem lịch sử trong ứng dụng. Tài khoản `demo1@bike.example` và đơn cũ được giữ nguyên.

## Chạy lại hoặc dựng trên máy mới

Yêu cầu Node.js 24, npm. Giữ `.env` hiện có. Nếu dựng mới, tạo `.env` từ `.env.example` và đặt JWT_SECRET ngẫu nhiên ít nhất 32 ký tự.

Dừng backend trước khi migrate/generate trên Windows:

```powershell
cd D:\bike_rental_app\backend
npm ci
npm run db:migrate
npx prisma generate
npm run db:history
npm run db:history:verify
npm run build
node scripts/check-history-api.mjs
npm run dev
```

Seed mặc định dùng DATABASE_URL trong `.env` (hiện là `file:./dev.db`). Có thể chọn một SQLite demo khác trong `backend/prisma` qua biến môi trường, rồi migrate trước. Không chạy công cụ này trên production.

Mỗi lần seed tự tạo bản sao SQLite nhất quán bằng VACUUM INTO trong `backend/backups`. Các đơn được nhận diện bằng `request_key=history:v1:...`; chạy lại không thêm trùng, không dịch ngày lịch sử, không reset hoặc xóa đơn cũ. Thời điểm gốc được lưu trong bảng `demo_history_runs`. Seed sửa đúng các timestamp REAL của đánh giá do phiên bản đầu của seed lịch sử tạo ra thành INTEGER để Prisma đọc được; không sửa đánh giá ngoài bộ lịch sử.

SQLite/database/backups không được commit Git. Catalog, script, migration và các ảnh WebP được giữ trong source để tái tạo trên máy khác. Đếm tổng có thể khác nếu database đích có dữ liệu sẵn; seed luôn thêm 1.500 tài khoản, 600 xe và 30.000 đơn mang định danh riêng trong lần đầu.

## Ảnh minh họa

- 60 ảnh xe khác nhau có sẵn trong dự án được dùng cho 60 mẫu; mỗi ảnh có thumbnail.
- Tạo mới 4 ảnh AI bối cảnh trạm: ven sông, công viên, phố và khu dân cư. Các trạm dùng chung ảnh theo bối cảnh, không phải 21 ảnh chụp địa điểm riêng biệt.
- Có đủ ảnh cục bộ và thumbnail cho mọi mẫu xe/trạm trong database; không cần dịch vụ ảnh ngoài để tải những ảnh này.
- Card trạm và trang chi tiết lấy `image_path` từ API; đã loại bỏ ánh xạ ảnh Unsplash hardcode theo ID ở card trạm.
- Ảnh hoàn chỉnh ở `backend/media/station-*.webp`, bản xem tổng ở `backend/media/station-contact-sheet.png`.
- Dùng built-in `image_gen`. Prompt chính xác lưu ở `docs/history-image-prompts.json`. Script `prepare-history-images.mjs` chỉ tối ưu kích thước/WebP và tạo thumbnail/contact sheet; ứng dụng không cần chạy lại script này.
- Ảnh chỉ minh họa, không xác nhận cấu hình, thương hiệu hoặc vị trí trạm thật. Bốn ảnh bối cảnh không đại diện cho ảnh nhiều góc của từng xe. Không tạo chân dung giả cho tài khoản không có trường avatar.

## Kiểm chứng

`db:history:verify` kiểm tra SQLite integrity/FK, 30.000 định danh đơn, lịch xe không chồng nhau, timeline, tiền thuê, quyền đánh giá, DateTime tương thích Prisma, đường dẫn ảnh và 60 hash ảnh xe khác nhau. Báo cáo tại `backend/prisma/history-verification.json`.

`check-history-api.mjs` kiểm tra health, 60 mẫu, 21 trạm, đăng nhập khách mô phỏng, đọc lịch sử/đánh giá và 128 request ảnh/thumbnail. Chạy sau `npm run build`. Không tạo đơn mới, không gọi Gemini thật.

Backend typecheck, lint và build đã đạt sau khi phục hồi các model schema của migration cũ và thêm migration tương thích. Expo export web đã đạt. Mobile typecheck toàn dự án còn lỗi có sẵn ở các màn hình cũ chưa đồng bộ; bộ dữ liệu không sửa toàn bộ các màn hình đó. Chưa xác minh trên điện thoại thật.

Kiểm tra Chrome chạy nền trên trang `/stations`: 20 ảnh trạm đã tải trên màn hình, không có page error. Ảnh chụp tại `docs/history-stations-web.png`. Có thể chạy lại `node scripts/check-history-web.mjs` sau khi export web vào `mobile/dist-history` với API URL `http://localhost:4000` và backend đang chạy. Cổng kiểm tra riêng là 8185; script tự đóng Chrome và server kiểm tra.

Đã so sánh 122 bản ghi gốc trong users, bike_types, bike_models, bike_images, bikes, rentals, reviews và favorites với bản sao trước thay đổi: các trường gốc giữ nguyên. Trường ảnh trạm và phần mô tả coupon được bổ sung để phù hợp giao diện hiện tại.
