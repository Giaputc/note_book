# step.md — Lộ trình thực hiện dự án

## Bước 0: Khởi chạy dự án

### Yêu cầu môi trường
- Node.js >= 18 (đã test với Node.js 22)
- npm >= 9
- Docker + Docker Compose (để chạy MongoDB)
- MongoDB 7 (chạy qua `database/docker-compose.yml`)

### Cài đặt & chạy
1. Chạy MongoDB:
   ```bash
   cd database
   cp .env.example .env   # nếu chưa có
   docker compose up -d
   ```
2. Cấu hình backend:
   ```bash
   cd backend
   cp .env.example .env.development
   # chỉnh MONGO_URI / JWT_ACCESS_SECRET nếu cần
   npm install
   ```
3. Chạy server (dev):
   ```bash
   cd backend
   npm run start:dev
   ```

### Kiểm tra đã chạy thành công
- Mở: `GET http://localhost:3000/`
- Kết quả mong đợi:
  ```json
  { "message": "Shop API is running" }
  ```
- Console server có log: `[shop-api-dev] started on port 3000 (development)` và `[MongoDB] Connected: ...`

---

## Bước 1: Auth Shop (Sign-up / Login / Logout / Refresh Token)

- **Mục tiêu:** Xây dựng nghiệp vụ xác thực Shop: đăng ký, đăng nhập, đăng xuất, cấp lại token; áp dụng bảo mật cơ bản (hash password, server-managed access token secret, refresh token opaque lưu hash, rotate + phát hiện reuse).

- **Các bước làm:**
  1. Khởi tạo cấu trúc backend Node.js/Express (`backend/src/*`) và cài packages cần thiết.
  2. Cấu hình env theo level (`.env.development`, `.env.production`, `.env.example`) và loader `NODE_ENV`.
  3. Kết nối MongoDB bằng Mongoose (singleton connection) và log trạng thái kết nối.
  4. Tạo model `Shop` và `Key` (session/token store): password hash (bcrypt), refresh token chỉ lưu SHA-256 hash.
  5. Tạo cơ chế token: access token JWT ký bằng `JWT_ACCESS_SECRET` (server), refresh token opaque random; hàm tạo cặp token.
  6. Implement API `POST /v1/api/shop/signup` (validate input, check trùng email, hash password, tạo shop + session/token).
  7. Implement API `POST /v1/api/shop/login` (validate input, verify password, cấp token mới, lưu session).
  8. Implement middleware `authentication` (x-client-id + authorization/access token) và `authenticationV2` (hỗ trợ x-rtoken-id cho refresh).
  9. Implement API `POST /v1/api/shop/logout` (yêu cầu auth, xóa session/keyStore).
  10. Implement API `POST /v1/api/shop/handlerRefreshToken` (verify refresh token bằng hash, rotate token, đưa hash cũ vào `refreshTokensUsed`, phát hiện reuse -> xóa session + 403).
  11. Thêm validation input (email format, password min 8 + có chữ và số, name length).
  12. Tạo Postman collection + hướng dẫn test và kiểm tra DB.

- **Đã làm được:**
  - File/code:
    - `backend/server.js` — entrypoint start server
    - `backend/src/app.js` — Express app, middleware, routes, error handler
    - `backend/src/configs/index.js` — config theo `NODE_ENV`
    - `backend/src/dbs/index.js` — kết nối MongoDB (Mongoose)
    - `backend/src/models/index.js` — `Shop`, `Key` (session/token)
    - `backend/src/services/index.js` — `AccessService`, `KeyTokenService`, `ShopService`
    - `backend/src/controllers/index.js` — controller signup/login/logout/refresh
    - `backend/src/auth/index.js` — tạo/verify access token, hash refresh token, middleware auth
    - `backend/src/routes/index.js`, `backend/src/routes/access/index.js` — routes
    - `backend/src/core/index.js` — response/error classes
    - `backend/src/utils/index.js` — asyncHandler, getInfoData, validate input
    - `backend/.env.example` — biến môi trường backend
  - API:
    - `GET /` — health check
    - `POST /v1/api/shop/signup` — đăng ký shop
    - `POST /v1/api/shop/login` — đăng nhập
    - `POST /v1/api/shop/logout` — đăng xuất (cần `x-client-id`, `authorization`)
    - `POST /v1/api/shop/handlerRefreshToken` — refresh token (cần `x-client-id`, `x-rtoken-id`)
  - Chức năng bảo mật đã làm:
    - Hash password bằng bcrypt
    - Access token JWT ký bằng secret server (env), không lưu private key trong DB
    - Refresh token opaque random, chỉ lưu SHA-256 hash trong DB
    - Rotate refresh token + phát hiện reuse (reuse -> xóa session, trả 403)
    - Validate input signup/login cơ bản

- **Chưa làm / hạn chế:**
  - Chưa có middleware API Key/Permissions (step 6 trong lộ trình cũ).
  - Chưa có rate limit / khóa tạm khi đăng nhập sai nhiều lần.
  - Chưa có CORS policy chặt chẽ cho production.
  - Chưa có cơ chế quản lý nhiều session/thiết bị (hiện 1 user ~ 1 session active do upsert).
  - Chưa có test tự động (unit/integration).
  - Chưa cấu hình HTTPS/Cloudflare ở tầng hạ tầng (user dự kiến bước tiếp theo).
  - `npm audit` từng báo lỗ hổng dependency (cần rà soát/cập nhật).

- **Cách user kiểm tra:**
  1. Chạy theo Bước 0, đảm bảo `GET http://localhost:3000/` trả `{"message":"Shop API is running"}`.
  2. Import `postman/auth-shop.postman_collection.json` vào Postman, đặt `base_url=http://localhost:3000`.
  3. Gọi **Signup** với body hợp lệ -> kỳ vọng `201`, có `metadata.shop._id`, `accessToken` (JWT), `refreshToken` (opaque).
  4. Gọi **Login** với đúng email/password -> kỳ vọng `200`, có token mới.
  5. Gọi **Refresh Token** với header `x-client-id` + `x-rtoken-id` (token hiện tại) -> kỳ vọng `200`, trả cặp token mới.
  6. Gọi lại **Refresh Token** bằng refresh token cũ -> kỳ vọng `403` và message `Something wrong happened! Please relogin`.
  7. Login lại, gọi **Logout** với `x-client-id` + `authorization` -> kỳ vọng `200`, `deletedCount: 1`.
  8. Kiểm tra DB:
     ```bash
     docker exec notes_mongodb mongosh -u notes -p notes_password --authenticationDatabase admin --quiet --eval "const d=db.getSiblingDB('shopDEV'); printjson(d.getCollection('Keys').find().toArray())"
     ```
     Kỳ vọng: có `refreshTokenHash`, `refreshTokensUsed`, `expiresAt`; **không có** `privateKey/publicKey`/refresh token plaintext.

- **Trạng thái:** [ ] Chờ user check
