# docs.md — Tài liệu dự án

## 1. Tên dự án
**Shop API (Auth / E-commerce backend)**

## 2. Mô tả
Backend API cho hệ thống Shop/E-commerce, triển khai theo lộ trình `docs/step.md`. Dự án tập trung vào xác thực người dùng (đăng ký/đăng nhập/đăng xuất/refresh token) và sẽ mở rộng sang các nghiệp vụ sản phẩm, kho, giảm giá. Đối tượng sử dụng: người học/backend dev thực hành xây dựng API Node.js + MongoDB.

## 3. Tiến độ
| Nghiệp vụ | Trạng thái | User đã check |
|---|---|---|
| Bước 0 - Khởi chạy dự án | Đã làm | [ ] |
| Bước 1 - Auth Shop (signup/login/logout/refresh token) | Đã làm, chờ check | [ ] |

## 4. Công nghệ sử dụng
- **Ngôn ngữ:** JavaScript (Node.js, CommonJS)
- **Runtime:** Node.js >= 18 (khuyến nghị 22.x)
- **Framework:** Express ^4.21.2
- **Database:** MongoDB 7 (Docker), Mongoose ^8.9.5
- **Auth/Security:** jsonwebtoken ^9.0.3, bcryptjs ^3.0.3, helmet ^8.0.0
- **Tiện ích:** dotenv ^16.4.5, morgan ^1.10.0, compression ^1.7.5, lodash ^4.18.1
- **Dev/Tooling:** Docker Compose (MongoDB), Postman (test thủ công)

## 5. Cấu trúc thư mục
```text
.
├── agent/
│   └── rule.md                  # Quy tắc làm việc/cập nhật tài liệu cho agent
├── backend/
│   ├── .env.example             # Mẫu biến môi trường backend
│   ├── package.json             # Dependencies/scripts backend
│   ├── server.js                # Entrypoint chạy server
│   └── src/
│       ├── app.js               # Khởi tạo Express app, middleware, route, error handler
│       ├── auth/index.js        # Tạo/verify token, middleware authentication
│       ├── configs/index.js     # Load config theo NODE_ENV
│       ├── controllers/index.js # Controller nhận request/ trả response
│       ├── core/index.js        # Class response/error chuẩn
│       ├── dbs/index.js         # Kết nối MongoDB (Mongoose singleton)
│       ├── helpers/index.js     # Helper (dự phòng)
│       ├── models/index.js      # Mongoose schemas (Shop, Key)
│       ├── postman/index.js     # (dự phòng)
│       ├── routes/
│       │   ├── index.js         # Router gốc (/v1/api)
│       │   └── access/index.js  # Routes signup/login/logout/refresh
│       ├── services/index.js    # Business logic (Access/Shop/KeyToken)
│       └── utils/index.js       # asyncHandler, getInfoData, validate input
├── database/
│   ├── .env.example             # Biến env cho Docker MongoDB/Postgres
│   ├── docker-compose.yml       # Chạy MongoDB (+ Postgres)
│   └── README.md
├── docs/
│   ├── docs.md                  # Tài liệu dự án (file này)
│   ├── step.md                  # Các bước triển khai theo nghiệp vụ
│   └── test.md                  # (lịch sử) hướng dẫn test cũ
├── postman/
│   ├── auth-shop.postman_collection.json  # Postman collection cho nghiệp vụ Auth Shop
│   └── auth-shop.test.md                   # Hướng dẫn test Postman cho Auth Shop
├── .env.example                 # Mẫu biến môi trường gốc dự án
├── .gitignore
└── test.md                      # Hướng dẫn test nhanh (trỏ tới postman/)
```
