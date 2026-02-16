# 🚀 Quick Start Guide

## Bước 1: Clone và cài đặt

```bash
cd /Users/kingwisdom/Documents/Workspace/Demo/Lixitet
npm install
```

## Bước 2: Cấu hình MongoDB Atlas

1. Tạo tài khoản miễn phí tại: https://www.mongodb.com/cloud/atlas
2. Tạo cluster mới (chọn FREE tier)
3. Tạo database user
4. Whitelist IP: 0.0.0.0/0 (cho development)
5. Lấy connection string

**Chi tiết xem file:** `MONGODB_SETUP.md`

## Bước 3: Cấu hình Environment Variables

Copy file `.env.example` thành `.env.local`:

```bash
cp .env.example .env.local
```

Sau đó mở `.env.local` và cập nhật:

```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/lixitet?retryWrites=true&w=majority
JWT_SECRET=change_this_to_random_string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

## Bước 4: Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt: http://localhost:3000

## Bước 5: Test ứng dụng

### Test người chơi:

1. Truy cập http://localhost:3000
2. Nhập tên của bạn
3. Nhấn "Bắt Đầu"
4. Chọn một lì xì để mở
5. Xem kết quả!

### Test admin:

1. Truy cập http://localhost:3000/admin
2. Đăng nhập: admin/admin123
3. Xem kết quả trong tab "Kết quả"
4. Cấu hình game trong tab "Cấu hình"

## ⚠️ Troubleshooting

### Lỗi: "Invalid scheme, expected connection string..."

→ Kiểm tra lại `MONGODB_URI` trong `.env.local`

### Lỗi: "Failed to play game"

→ Đảm bảo MongoDB đã được cấu hình đúng

### Lỗi: Tailwind CSS không hoạt động

→ Chạy lại `npm install` và restart server

## 📚 Tài liệu

- `README.md` - Tài liệu đầy đủ
- `MONGODB_SETUP.md` - Hướng dẫn setup MongoDB chi tiết
- `PROJECT_SUMMARY.md` - Tổng quan dự án

## 🎉 Chúc bạn thành công!

Nếu mọi thứ hoạt động tốt, bạn sẽ thấy:

- ✅ Trang chủ với cây lì xì đẹp mắt
- ✅ Có thể mở lì xì và nhận quà
- ✅ Admin dashboard hoạt động
- ✅ Dữ liệu được lưu vào MongoDB

**Happy Lunar New Year! 🧧**
