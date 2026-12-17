# Notebook App (MVP)

Ứng dụng ghi chú web theo mô hình **Workspace -> Notebook -> Page**.

## Công nghệ
- **Backend:** Node.js + Express + MongoDB (Mongoose)
- **Frontend:** Next.js (App Router)
- **Database:** Docker Compose (MongoDB + PostgreSQL)

> Ghi chú: README cũ từng mô tả FastAPI. Code hiện tại trong repo là Node/Express + Next.js.

## Tính năng hiện có
- Auth: đăng ký / đăng nhập / đăng xuất / refresh token
- Workspace / Notebook / Page (CRUD cơ bản)
- Ghi chú: tạo/sửa/xóa mềm, khôi phục, xóa vĩnh viễn
- Tự động lưu (autosave), ghim, tìm kiếm, phân trang
- Rich text: đậm/nghiêng/gạch chân, căn trái/giữa/phải, 7 màu chữ, H1/H2/H3, bảng/cột
- Markdown: soạn Markdown + preview + chuyển đổi Markdown <-> HTML
- Tạo node chỉ thực hiện từ **Sơ đồ**; bấm vào node Page trên sơ đồ sẽ mở trình soạn thảo của node đó
- Sơ đồ node nằm ngang (Workspace → Notebook → Page): chọn node rồi "+ Thêm node" để tạo Page (tên node = tiêu đề, chủ đề = phụ đề); ở node gốc tạo Page gốc, không tự tạo Notebook mới; dòng phụ của node hiển thị chủ đề thay vì trạng thái "có page/chưa mở"; node đã có con thì node mới xuống dòng; node gốc (Workspace) cũng chọn/sửa tên/đổi màu được; mở rộng/thu gọn bằng nút +/− trên node (hoặc đúp chuột), xóa node
- Dark mode

## Cấu trúc thư mục
```text
.
├── backend/      # API Node.js/Express
├── frontend/     # Web Next.js
├── database/     # Docker Compose + init scripts (MongoDB/PostgreSQL)
├── docs/         # Tài liệu dự án (step.md, ...)
├── postman/      # Postman collection
└── Makefile      # Lệnh chạy nhanh
```

## Yêu cầu
- Node.js >= 18
- npm >= 9
- Docker + Docker Compose

## Chạy nhanh (Makefile)
```bash
make help
make setup          # tạo file env nếu chưa có
make db-up          # chạy database bằng Docker
make install        # cài dependencies backend + frontend
make backend-dev    # terminal 1 - backend http://localhost:3000
make frontend-dev   # terminal 2 - frontend http://localhost:3001
```

## Chạy thủ công
### 1. Database
```bash
cd database
cp .env.example .env
docker compose up -d
```

### 2. Backend
```bash
cd backend
cp .env.example .env.development
npm install
npm run start:dev
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## URL local
- Frontend: `http://localhost:3001`
- Backend: `http://localhost:3000`
- Health check: `http://localhost:3000/health`

## Lệnh Makefile hay dùng
- `make setup` — tạo env files
- `make db-up` / `make db-down` / `make db-ps` / `make db-logs`
- `make backend-dev` / `make backend-start`
- `make frontend-dev` / `make frontend-build`
- `make install` — cài dependencies cho backend + frontend

## Tài liệu
- Lộ trình chi tiết: `docs/step.md`
- Postman: `postman/`

## Ghi chú
- Database chạy bằng **Docker Compose** (không cài MongoDB/PostgreSQL trực tiếp).
- Backend hiện dùng MongoDB làm DB runtime chính.
- Có script PostgreSQL FTS mẫu: `database/init/postgres/002_search_fts.sql` (chưa nối runtime search của Node backend sang PostgreSQL).
