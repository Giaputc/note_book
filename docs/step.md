# step.md — Lộ trình thực hiện dự án

## Bước 0: Khởi chạy dự án

### Yêu cầu môi trường
- Node.js >= 18 (đã test với Node.js 22)
- npm >= 9
- Docker + Docker Compose (để chạy MongoDB/PostgreSQL)
- MongoDB 7 (chạy qua `database/docker-compose.yml`)

### Cách chạy nhanh (Makefile)
```bash
make help
make setup
make db-up
make install
make backend-dev    # terminal 1 (http://localhost:3000)
make frontend-dev   # terminal 2 (http://localhost:3001)
```

### Cài đặt & chạy (thủ công)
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
3. Chạy backend (dev):
   ```bash
   cd backend
   npm run start:dev
   ```
4. Chạy frontend Next.js (dev):
   ```bash
   cd frontend
   cp .env.example .env.local   # nếu chưa có
   npm install
   npm run dev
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

---

## Bước 2: Notes/Pages cốt lõi (CRUD, autosave, ghim, tìm kiếm, thùng rác, phân trang)

- **Mục tiêu:** Xây dựng tính năng ghi chú cốt lõi cho user đã đăng nhập: tạo/sửa/xóa ghi chú, tự động lưu, ghim, tìm kiếm, thùng rác khôi phục, phân trang.

- **Các bước làm:**
  1. Tạo model `Note/Page` (Mongo) với các field: `owner`, `title`, `content`, `contentFormat`, `isPinned`, `deletedAt`, `tags`, `folder`, timestamps.
  2. Tạo `NoteService` cho CRUD + soft delete + restore + permanent delete + list/search/pagination.
  3. Tạo `NoteController` và routes `/v1/api/notes` (alias `/v1/api/pages`), bảo vệ bằng middleware `authentication`.
  4. Thêm phân trang (`page`, `limit`, trả `total`, `totalPages`, `skip`) cho list notes và trash.
  5. Thêm frontend (ban đầu bản tĩnh) để thao tác đầy đủ các tính năng.
  6. Chuyển frontend sang Next.js (App Router).

- **Đã làm được:**
  - API (cần `x-client-id` + `authorization`):
    - `POST /v1/api/notes` — tạo page/ghi chú
    - `GET /v1/api/notes` — danh sách (lọc theo `q`, `workspaceId`, `notebookId`, `tag`, `folder`, `pinned`, `page`, `limit`)
    - `GET /v1/api/notes/:id` — chi tiết
    - `PATCH /v1/api/notes/:id` — cập nhật (autosave/title/content/pin/format/...)
    - `DELETE /v1/api/notes/:id` — xóa mềm (đưa vào thùng rác)
    - `GET /v1/api/notes/trash` — danh sách thùng rác (có phân trang)
    - `POST /v1/api/notes/:id/restore` — khôi phục
    - `DELETE /v1/api/notes/:id/permanent` — xóa vĩnh viễn
    - Alias: `/v1/api/pages/*` dùng chung router
  - Tính năng:
    - Tạo/sửa/xóa ghi chú, autosave (debounce) từ frontend
    - Ghim/bỏ ghim, sort ghi chú ghim lên đầu + theo thời gian sửa mới nhất
    - Tìm kiếm theo tiêu đề/nội dung (`q`)
    - Thùng rác: soft delete, khôi phục, xóa vĩnh viễn
    - Phân trang (Trước/Sau, Trang X/Y)
  - File/code chính:
    - `backend/src/models/index.js`
    - `backend/src/services/note.service.js`
    - `backend/src/controllers/note.controller.js`
    - `backend/src/routes/note/index.js`
    - `backend/src/routes/index.js`
    - `frontend/` (Next.js App Router)

- **Chưa làm / hạn chế:**
  - Chưa có optimistic concurrency/version conflict khi autosave.
  - Chưa có test tự động.
  - Search runtime hiện dùng Mongo regex/text query (chưa phải PostgreSQL FTS runtime).

- **Cách user kiểm tra:**
  1. Chạy backend + MongoDB.
  2. Chạy frontend Next.js (`cd frontend && npm run dev`) mở `http://localhost:3001`.
  3. Đăng ký/đăng nhập.
  4. Tạo page, gõ nội dung và chờ autosave; reload trang kiểm tra còn dữ liệu.
  5. Ghim page, tìm kiếm theo từ khóa, chuyển trang.
  6. Xóa page -> vào Thùng rác -> khôi phục / xóa vĩnh viễn.

- **Trạng thái:** [ ] Chờ user check

---

## Bước 3: Workspace / Notebook / Page + Rich Text / Markdown + Next.js frontend

- **Mục tiêu:** Nâng cấu trúc dữ liệu theo hướng Workspace -> Notebook -> Page, bổ sung rich text/markdown và chuyển frontend sang Next.js.

- **Các bước làm:**
  1. Thêm model `Workspace` (multi-tenancy cơ bản: owner + members) và `Notebook` (theo chủ đề, thuộc workspace).
  2. Mở rộng `Note/Page` với `workspace`, `notebook`, `contentFormat` (`html`/`markdown`).
  3. Thêm API CRUD workspace/notebook và filter page theo workspace/notebook.
  4. Bổ sung editor rich text (đậm/nghiêng/gạch chân/căn trái-giữa-phải/7 màu/H1-H2-H3/bảng-cột) và chế độ Markdown (preview + chuyển đổi HTML <-> Markdown).
  5. Thêm script PostgreSQL FTS mẫu cho search index (`database/init/postgres/002_search_fts.sql`).
  6. Chuyển frontend sang Next.js App Router.

- **Đã làm được:**
  - Workspace API:
    - `POST /v1/api/workspaces` — tạo workspace
    - `GET /v1/api/workspaces` — danh sách workspace của user
  - Notebook API:
    - `POST /v1/api/notebooks` — tạo notebook (thuộc workspace)
    - `GET /v1/api/notebooks?workspaceId=...` — list notebook
    - `GET /v1/api/notebooks/:id` — chi tiết
    - `PATCH /v1/api/notebooks/:id` — cập nhật
    - `DELETE /v1/api/notebooks/:id` — xóa mềm notebook (và soft-delete page bên trong)
  - Page/Note:
    - Hỗ trợ `workspaceId`, `notebookId`, `contentFormat`
    - Filter theo workspace/notebook
    - Hỗ trợ `parentId` để page làm node cha của page khác (`GET /notes?parentId=root` lấy node gốc)
    - Thêm `topic` làm phụ đề của page/node (hiển thị dưới tiêu đề node)
  - Workspace API bổ sung `PATCH /v1/api/workspaces/:id` (sửa tên/mô tả/màu node gốc)
    - Xóa/thùng rác/xóa vĩnh viễn một node thì áp dụng luôn cho node con cháu
  - Frontend Next.js:
    - Chọn/tạo workspace, chọn/tạo notebook
    - Sơ đồ node nằm ngang: Workspace → Notebook → Page (có thể mở rộng page cha thành node con); node đã có con thì node mới xuống dòng tránh chồng chéo; mở rộng/thu gọn bằng nút +/− trên node hoặc đúp chuột
    - Trên sơ đồ: chọn node rồi "+ Thêm node" sẽ tạo node con ngay tại node đang chọn; sửa tên/đổi màu/xóa node
    - Tạo page trong notebook
    - Rich text toolbar: B/I/U, căn trái/giữa/phải, 7 màu, H1/H2/H3, chèn bảng/cột
    - Markdown mode + preview + chuyển đổi HTML <-> Markdown
    - Dark mode, pagination, trash
  - PostgreSQL FTS (chuẩn bị):
    - `database/init/postgres/002_search_fts.sql` (bảng `page_search_index`, `tsvector` + GIN index, ví dụ query)

- **Chưa làm / hạn chế:**
  - Multi-tenancy mới ở mức cơ bản (chưa có mời thành viên/quản lý role UI).
  - Search runtime chưa nối PostgreSQL FTS (đang search bằng Mongo).
  - Markdown lưu dạng string theo `contentFormat`; chưa có pipeline sanitize HTML phía backend.
  - Frontend là bản port Next.js dạng client component lớn (chưa tách nhỏ theo chuẩn component/hook).

- **Cách user kiểm tra:**
  1. Chạy backend (`cd backend && npm run dev`) và frontend (`cd frontend && npm run dev`).
  2. Mở `http://localhost:3001`, đăng nhập.
  3. Tạo workspace mới, tạo notebook theo chủ đề.
  4. Tạo page trong notebook, thử rich text (đậm/màu/H1/căn giữa/bảng-cột).
  5. Chuyển chế độ Markdown, sửa nội dung, xem preview, reload kiểm tra lưu đúng.
  6. Kiểm tra API notebooks/workspaces bằng Postman/curl với header auth.

- **Trạng thái:** [ ] Chờ user check
