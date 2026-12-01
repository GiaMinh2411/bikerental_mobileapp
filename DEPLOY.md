# Hướng dẫn Deploy nhanh (Web + Admin + API)

Project đã được cấu hình sẵn để deploy **1 bước** (chạy chung Backend API + Web + `/admin` trên cùng 1 domain, tự động đồng bộ schema SQLite và auto-seed dữ liệu khi DB trống) hoặc tách riêng Frontend/Backend.

---

## Cách 1: Deploy nhanh nhất — 1 dịch vụ duy nhất trên Render (Khuyến nghị)

Không cần cấu hình CORS thủ công hay tạo 2 host riêng:

1. Push code lên GitHub.
2. Vào [Render](https://render.com) → **New +** → **Blueprint** → chọn repo này.
3. Render tự đọc file `render.yaml` ở thư mục gốc (`bikerental-app`):
   - Tự build `backend` (`prisma generate` + `tsc`) và export `mobile/dist` (`npx expo export --platform web`).
   - Tự tạo `JWT_SECRET`, đẩy schema (`prisma db push`), auto-seed `33` mẫu xe (`156` xe), `6` trạm, tài khoản demo và tài khoản admin (`admin@bike.example` / `Admin12345!`) nếu DB trống.
4. Sau khi deploy xong, mở:
   - Trang người dùng: `https://<ten-app>.onrender.com/`
   - Trang quản trị riêng: `https://<ten-app>.onrender.com/admin`
   - Health check API: `https://<ten-app>.onrender.com/health`

> Ghi chú miễn phí trên Render: Gói Free ngủ sau 15 phút không có truy cập và sử dụng disk tạm (khi container khởi động lại DB sẽ tự seed lại dữ liệu mẫu ban đầu). Nếu cần lưu đơn hàng lâu dài không mất khi redeploy, gắn thêm Render Persistent Disk vào `/app/backend/prisma` hoặc dùng PostgreSQL/SQLite volume bền.

---

## Cách 2: Deploy nhanh bằng Docker / Railway / Fly.io / VPS

Repo đã có sẵn `Dockerfile` và `.dockerignore` ở thư mục gốc:

```bash
docker build -t bikerental-app .
docker run -d -p 4000:4000 \
  -e JWT_SECRET="thay-bang-chuoi-bi-mat-dai-it-nhat-32-ky-tu" \
  -e CORS_ORIGINS="*" \
  --name bikerental bikerental-app
```

- Truy cập ngay tại `http://localhost:4000` (cả Web, `/admin`, `/media` và API).
- Muốn giữ dữ liệu SQLite bền qua các lần restart container: mount volume vào `/app/backend/prisma`.

---

## Cách 3: Tách Frontend (Vercel / Netlify) + Backend (Render)

Nếu muốn đặt Web lên Vercel hoặc Netlify riêng:

1. **Backend:** Deploy thư mục `backend` lên Render/Railway với `JWT_SECRET` (32+ ký tự) và `CORS_ORIGINS` (hỗ trợ sẵn wildcard như `https://*.vercel.app,https://*.netlify.app`).
2. **Frontend (Vercel):** Tạo project trên Vercel, đặt **Root Directory** = `mobile` (tự nhận `mobile/vercel.json`), thêm biến môi trường:
   - `EXPO_PUBLIC_API_URL=https://<domain-backend-cua-ban>`
3. **Frontend (Netlify):** Đặt **Base directory** = `mobile` (tự nhận `mobile/netlify.toml`) và thêm `EXPO_PUBLIC_API_URL`.

---

## Tài khoản kiểm thử mặc định sau khi deploy

- **Quản trị viên (`/admin`):** `admin@bike.example` / `Admin12345!`
- **Khách hàng demo:** `demo1@bike.example` / `Demo12345!`

---

## Build Mobile App (Android APK qua EAS)

```powershell
cd mobile
npx eas-cli login
npx eas-cli init
# Đặt EXPO_PUBLIC_API_URL=https://<domain-backend> trong EAS Environment
npx eas-cli build --platform android --profile preview
```
