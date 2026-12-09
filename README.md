# Notes App (MVP)

Ứng dụng ghi chú đa nền tảng (Web + Mobile) với backend FastAPI và database chạy bằng Docker Compose.

## Cấu trúc
- `docs/` — tài liệu dự án (`docs.md`, `step.md`)
- `database/` — Docker Compose cho PostgreSQL và MongoDB
- `backend/` — FastAPI (API + logic nghiệp vụ)
- `frontend/` — Next.js (giao diện web)
- `mobile/` — Kotlin (ứng dụng mobile Android)

## Quyết định bước 0 (theo `docs/step.md`)
- PostgreSQL: lưu tài khoản/mật khẩu/thông tin user.
- MongoDB: lưu nội dung ghi chú.

## 1) Chạy Database (Docker Compose)
```bash
cd database
cp .env.example .env
docker compose up -d
docker compose ps
```

Chi tiết: `database/README.md`
