# RULE CHO AGENT

## 0. Nguyên tắc chung
- Làm từng nghiệp vụ một. Xong 1 nghiệp vụ thì cập nhật đủ 4 tài liệu bên dưới, rồi DỪNG và chờ user check.
- Chỉ sang nghiệp vụ tiếp theo khi user xác nhận "OK".
- Không ghi những gì chưa làm hoặc chưa chạy thử thành "đã xong".

## 1. step.md  (gốc dự án)
Ghi các bước thực hiện theo thứ tự.

### Bước 0: Khởi chạy dự án (bắt buộc luôn có)
- Yêu cầu môi trường (phiên bản runtime, DB...)
- Lệnh cài đặt, copy .env.example -> .env, chạy dự án
- Cách kiểm tra đã chạy thành công (URL, kết quả mong đợi)

### Bước N: <Tên nghiệp vụ> ghi vào  step.md
Mỗi nghiệp vụ gồm:
- **Mục tiêu:** 1-2 câu
- **Các bước làm:** liệt kê đánh số
- **Đã làm được:** danh sách file/API/chức năng thực tế
- **Chưa làm / hạn chế:** Nêu lý do và để cuối cùng
- **Cách user kiểm tra:** các bước cụ thể + kết quả mong đợi
- **Trạng thái:** [ ] Chờ user check  /  [x] User đã duyệt

## 2. Test Postman (mỗi nghiệp vụ 1 file)
- Đường dẫn: `postman/<ten-nghiep-vu>.postman_collection.json`
- Kèm mục hướng dẫn test trong test.md  cùng tên.
- Mỗi API phải ghi rõ:
  - Ghi rõ nghiệp vụ đang test api này   
  - Method + URL, header cần thiết
  - **Đầu vào (input):** từng trường body/query/param: tên, kiểu, bắt buộc hay không, ví dụ 
  - **Đầu ra (output):** status code + JSON response mẫu
  - **Các bước test theo thứ tự** 
  - Ít nhất 1 test case trường hợp lỗi (thiếu field, sai token...)
- Dùng biến collection (`{{base_url}}`, `{{token}}`), không hard-code.

## 3. docs.md  (gốc dự án)
Phải có đủ các mục:
1. Tên dự án
2. Mô tả: dự án làm gì, cho ai
3. Tiến độ: đã hoàn thiện đến bước nào (bảng: nghiệp vụ | trạng thái | user đã check)
4. Công nghệ sử dụng (ngôn ngữ, framework, DB, thư viện chính + phiên bản)
5. Cấu trúc thư mục (dạng cây, chú thích từng thư mục/file chính)
- Cập nhật mục 3 và 5 sau mỗi nghiệp vụ.

## 4. .env.example  (gốc dự án)
- Liệt kê TOÀN BỘ biến môi trường mà code đang đọc, không thiếu, không thừa.
- Mỗi biến có comment: ý nghĩa, bắt buộc hay tùy chọn, ví dụ giá trị.
- Tuyệt đối không ghi secret/key thật, chỉ dùng giá trị mẫu (`your_secret_here`).
- Thêm/xóa biến trong code thì phải cập nhật file này ngay.
- Không commit file `.env` thật (kiểm tra .gitignore).
