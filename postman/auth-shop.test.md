# Hướng dẫn test Postman — Nghiệp vụ: Auth Shop

Collection: `postman/auth-shop.postman_collection.json`

## Chuẩn bị
- Base URL: `{{base_url}}` = `http://localhost:3000`
- Chạy MongoDB: `cd database && docker compose up -d`
- Chạy backend: `cd backend && npm install && npm run start:dev`

Biến collection (tự set bởi script Test trong Signup/Login/Refresh):
- `{{base_url}}`, `{{client_id}}`, `{{access_token}}`, `{{refresh_token}}`

---

## API 1: Health check
- **Nghiệp vụ:** Auth Shop (kiểm tra service chạy)
- **Method + URL:** `GET {{base_url}}/`
- **Header:** không bắt buộc
- **Đầu vào:** không có
- **Đầu ra (200):**
  ```json
  { "message": "Shop API is running" }
  ```
- **Các bước test:** Gửi request -> nhận 200.
- **Case lỗi:** nếu server chưa chạy -> Postman báo không kết nối được (connection error).

## API 2: Sign-up Shop
- **Nghiệp vụ:** Auth Shop (đăng ký)
- **Method + URL:** `POST {{base_url}}/v1/api/shop/signup`
- **Header:** `Content-Type: application/json`
- **Đầu vào (body JSON):**
  | Trường | Kiểu | Bắt buộc | Ví dụ |
  |---|---|---:|---|
  | name | string (2-150 ký tự) | không | `"Shop Demo"` |
  | email | string (email hợp lệ) | có | `"shop.demo@example.com"` |
  | password | string (>=8, có chữ và số) | có | `"Password123"` |
- **Đầu ra (201):**
  ```json
  {
    "message": "Registered OK!",
    "status": 201,
    "metadata": {
      "shop": { "_id": "<id>", "name": "Shop Demo", "email": "shop.demo@example.com" },
      "tokens": { "accessToken": "<jwt>", "refreshToken": "<opaque-hex>" }
    }
  }
  ```
- **Các bước test:** Gửi body hợp lệ -> 201 -> script tự lưu `client_id/access_token/refresh_token`.
- **Case lỗi (>=1):** body `{ "name":"A", "email":"bad-email", "password":"123" }` -> **400 Bad Request** (validation). Hoặc email trùng -> **409 Conflict**.

## API 3: Login Shop
- **Nghiệp vụ:** Auth Shop (đăng nhập)
- **Method + URL:** `POST {{base_url}}/v1/api/shop/login`
- **Header:** `Content-Type: application/json`
- **Đầu vào (body JSON):**
  | Trường | Kiểu | Bắt buộc | Ví dụ |
  |---|---|---:|---|
  | email | string | có | `"shop.demo@example.com"` |
  | password | string | có | `"Password123"` |
- **Đầu ra (200):**
  ```json
  {
    "message": "Login success!",
    "status": 200,
    "metadata": {
      "shop": { "_id": "<id>", "name": "Shop Demo", "email": "shop.demo@example.com" },
      "tokens": { "accessToken": "<jwt>", "refreshToken": "<opaque-hex>" }
    }
  }
  ```
- **Các bước test:** Gửi email/password đúng -> 200 -> script tự lưu token.
- **Case lỗi:** sai password -> **401** `Authentication error`; email không tồn tại/invalid -> **400**.

## API 4: Refresh Token
- **Nghiệp vụ:** Auth Shop (cấp lại token + rotate + phát hiện reuse)
- **Method + URL:** `POST {{base_url}}/v1/api/shop/handlerRefreshToken`
- **Header:**
  | Header | Bắt buộc | Ví dụ |
  |---|---:|---|
  | Content-Type | có | `application/json` |
  | x-client-id | có | `{{client_id}}` |
  | x-rtoken-id | có | `{{refresh_token}}` (refresh token hiện tại) |
- **Đầu vào:** body `{}` (rỗng)
- **Đầu ra (200):**
  ```json
  {
    "message": "Get token success!",
    "status": 200,
    "metadata": {
      "user": { "userId": "<id>", "email": "shop.demo@example.com" },
      "tokens": { "accessToken": "<jwt-moi>", "refreshToken": "<opaque-moi>" }
    }
  }
  ```
- **Các bước test:** Dùng refresh token hiện tại -> 200 -> token mới được lưu; token cũ bị đưa vào `refreshTokensUsed`.
- **Case lỗi:** dùng lại refresh token cũ (reuse) -> **403**:
  ```json
  { "status":"error","code":403,"message":"Something wrong happened! Please relogin" }
  ```
  (session bị xóa; phải login lại). Thiếu header -> **401/4xx**.

## API 5: Logout
- **Nghiệp vụ:** Auth Shop (đăng xuất)
- **Method + URL:** `POST {{base_url}}/v1/api/shop/logout`
- **Header:**
  | Header | Bắt buộc | Ví dụ |
  |---|---:|---|
  | x-client-id | có | `{{client_id}}` |
  | authorization | có | `{{access_token}}` (access token hiện tại) |
- **Đầu vào:** không có body
- **Đầu ra (200):**
  ```json
  {
    "message": "Logout success!",
    "status": 200,
    "metadata": { "acknowledged": true, "deletedCount": 1 }
  }
  ```
- **Các bước test:** Login lấy access token -> gọi Logout -> 200.
- **Case lỗi:** thiếu `authorization` -> **401/403** (AuthFailureError: Invalid Request).

---

## Luồng test theo thứ tự (khuyến nghị)
1. **Welcome** -> 200
2. **Signup** (body hợp lệ) -> 201 (token được lưu)
3. **Signup lỗi validation** -> 400
4. **Login** -> 200
5. **Login sai password** -> 401
6. **Refresh Token** (dùng token hiện tại) -> 200 (token mới được lưu)
7. **Refresh Token reuse** (dùng lại token cũ ở bước 6) -> 403
8. **Login lại** -> 200
9. **Logout** -> 200
10. **Logout lỗi thiếu authorization** -> 401/403

## Kiểm tra DB sau khi test
```bash
docker exec notes_mongodb mongosh -u notes -p notes_password --authenticationDatabase admin --quiet --eval "const d=db.getSiblingDB('shopDEV'); printjson(d.getCollection('Keys').find().toArray())"
```
Kỳ vọng: có `refreshTokenHash`, `refreshTokensUsed`, `expiresAt`; **không có** `privateKey/publicKey`/refresh token plaintext.
