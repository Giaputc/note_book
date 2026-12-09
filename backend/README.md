# Shop Backend (Node.js)

Backend được khởi tạo theo `docs/step.md` (Bước 2-4).

## Cấu trúc (Bước 2)
- `server.js` — entry start server
- `src/app.js` — khởi tạo express app, middleware, routes, error handler
- `src/configs/` — cấu hình env theo level
- `src/dbs/` — kết nối MongoDB (Mongoose)
- `src/routes/`, `src/controllers/`, `src/services/`, `src/models/` — các tầng nghiệp vụ
- `src/auth/`, `src/core/`, `src/utils/`, `src/helpers/` — hỗ trợ

## Cấu hình môi trường (Bước 4)
Các file env theo level:
- `.env.development`
- `.env.production`
- `.env.example`

Chọn môi trường bằng `NODE_ENV` (mặc định `development`).

## Kết nối MongoDB (Bước 3)
- File: `src/dbs/index.js`
- Dùng Mongoose + singleton connection
- Có log/check connection và xử lý event cơ bản
- Có ghi chú "7 điều lưu ý" trong code

## Chạy project
```bash
cd backend
npm install
npm run start:dev
# hoặc
npm run start:pro
```

Kiểm tra nhanh:
```bash
curl http://localhost:3000/
```
