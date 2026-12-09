# Database (Docker Compose)

Theo `docs/step.md`:
- **PostgreSQL**: lưu tài khoản/mật khẩu/thông tin user.
- **MongoDB**: lưu nội dung ghi chú.

## Chạy database
```bash
cd database
cp .env.example .env
docker compose up -d
docker compose ps
```

## Kiểm tra nhanh
```bash
docker compose logs -f postgres
docker compose logs -f mongodb
```

## Kết nối mặc định
- PostgreSQL: `localhost:5432` (db `notes_db`, user `notes`)
- MongoDB: `localhost:27017` (db `notes_db`, user `notes`)

## Init scripts
- `init/postgres/001_init.sql` — tạo bảng `users`
- `init/mongo/001_init.js` — tạo collection/index `notes`

> Lưu ý: script init chỉ tự chạy khi volume database được tạo lần đầu.
