# Hướng dẫn cấu hình MongoDB Atlas

## Bước 1: Tạo tài khoản MongoDB Atlas

1. Truy cập https://www.mongodb.com/cloud/atlas
2. Nhấn "Try Free" để đăng ký tài khoản miễn phí
3. Đăng nhập vào tài khoản của bạn

## Bước 2: Tạo Cluster

1. Sau khi đăng nhập, nhấn "Create" để tạo cluster mới
2. Chọn plan **FREE** (M0 Sandbox)
3. Chọn region gần bạn nhất (ví dụ: Singapore)
4. Đặt tên cluster (hoặc để mặc định "Cluster0")
5. Nhấn "Create Cluster"

## Bước 3: Tạo Database User

1. Trong menu bên trái, chọn "Database Access"
2. Nhấn "Add New Database User"
3. Chọn "Password" authentication
4. Nhập username và password (lưu lại để dùng sau)
   - Ví dụ: username: `lixitet_user`, password: `YourSecurePassword123`
5. Trong "Database User Privileges", chọn "Read and write to any database"
6. Nhấn "Add User"

## Bước 4: Whitelist IP Address

1. Trong menu bên trái, chọn "Network Access"
2. Nhấn "Add IP Address"
3. Có 2 lựa chọn:
   - **Cho development**: Nhấn "Allow Access from Anywhere" (IP: 0.0.0.0/0)
   - **Cho production**: Thêm IP cụ thể của server
4. Nhấn "Confirm"

## Bước 5: Lấy Connection String

1. Quay lại "Database" trong menu bên trái
2. Nhấn nút "Connect" trên cluster của bạn
3. Chọn "Connect your application"
4. Chọn Driver: **Node.js** và Version: **6.9 or later**
5. Copy connection string, nó sẽ có dạng:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Bước 6: Cấu hình .env.local

1. Mở file `.env.local` trong dự án
2. Thay thế `<username>` và `<password>` trong connection string
3. Thêm tên database vào cuối (ví dụ: `/lixitet`)
4. Cập nhật file:

```env
MONGODB_URI=mongodb+srv://lixitet_user:YourSecurePassword123@cluster0.xxxxx.mongodb.net/lixitet?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Bước 7: Khởi động lại server

1. Dừng server Next.js (Ctrl+C)
2. Chạy lại: `npm run dev`
3. Truy cập http://localhost:3000

## Kiểm tra kết nối

1. Mở trình duyệt và truy cập http://localhost:3000
2. Nhập tên và nhấn "Bắt Đầu"
3. Chọn một lì xì để mở
4. Nếu thấy kết quả phần thưởng, kết nối thành công! 🎉

## Xem dữ liệu trong MongoDB Atlas

1. Trong MongoDB Atlas, chọn "Database" → "Browse Collections"
2. Bạn sẽ thấy database `lixitet` với 2 collections:
   - `gameconfigs` - Cấu hình game
   - `players` - Danh sách người chơi và kết quả

## Lưu ý bảo mật

⚠️ **QUAN TRỌNG:**

- Không commit file `.env.local` lên Git
- Thay đổi `ADMIN_USERNAME` và `ADMIN_PASSWORD` thành giá trị riêng
- Thay đổi `JWT_SECRET` thành một chuỗi ngẫu nhiên dài
- Trong production, không dùng "Allow Access from Anywhere", chỉ whitelist IP cụ thể

## Troubleshooting

### Lỗi: "Invalid scheme, expected connection string to start with mongodb://"

- Kiểm tra lại connection string trong `.env.local`
- Đảm bảo không có khoảng trắng thừa
- Đảm bảo đã thay thế `<username>` và `<password>` đúng

### Lỗi: "Authentication failed"

- Kiểm tra lại username và password
- Đảm bảo đã tạo database user trong MongoDB Atlas
- Kiểm tra password có ký tự đặc biệt cần encode (dùng encodeURIComponent)

### Lỗi: "Connection timeout"

- Kiểm tra Network Access trong MongoDB Atlas
- Đảm bảo đã whitelist IP address
- Kiểm tra kết nối internet

## Hỗ trợ

Nếu gặp vấn đề, tham khảo:

- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- Mongoose Documentation: https://mongoosejs.com/docs/
