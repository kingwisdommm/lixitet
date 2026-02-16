# 🧧 Lì Xì Tết - Red Envelope Game

Ứng dụng web fullstack cho phép người dùng chơi game mở lì xì tết và nhận quà may mắn. Được xây dựng với Next.js, Tailwind CSS và MongoDB.

## ✨ Tính năng

### Cho người chơi:

- 🎮 Nhập tên để bắt đầu chơi
- 🌳 Cây lì xì tương tác với hiệu ứng đẹp mắt
- 🎁 Mở lì xì ngẫu nhiên để nhận quà
- 🏆 Phần thưởng đa dạng với nhiều loại khác nhau
- 🎊 Lời chúc tết ngẫu nhiên khi không trúng thưởng
- 🎨 Giao diện đẹp với animation mượt mà

### Cho Admin:

- 🔐 Đăng nhập bảo mật
- 📊 Xem thống kê và kết quả chi tiết
- ⚙️ **Thêm/xóa/sửa phần thưởng tùy ý** (tên, giá trị, màu sắc, icon)
- 🎊 **Quản lý lời chúc tết** cho người không trúng thưởng
- 🔄 Reset game để chơi lại từ đầu

## 🚀 Cài đặt

### 1. Clone repository

```bash
git clone <your-repo-url>
cd lixitet
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình môi trường

Tạo file `.env.local` và thêm các biến môi trường:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Kết nối MongoDB Atlas

1. Truy cập [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Tạo một cluster miễn phí
3. Tạo database user
4. Whitelist IP address của bạn (hoặc cho phép tất cả: 0.0.0.0/0)
5. Lấy connection string và thay thế vào `MONGODB_URI`

Connection string có dạng:

```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/lixitet?retryWrites=true&w=majority
```

### 5. Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt và truy cập [http://localhost:3000](http://localhost:3000)

## 📁 Cấu trúc dự án

```
lixitet/
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── admin/        # Admin endpoints
│   │   │   ├── config/       # Game configuration
│   │   │   ├── play/         # Play game endpoint
│   │   │   ├── reset/        # Reset game
│   │   │   └── results/      # Get results
│   │   ├── admin/            # Admin dashboard page
│   │   ├── globals.css       # Global styles
│   │   ├── layout.tsx        # Root layout
│   │   └── page.tsx          # Home page
│   ├── components/           # React components
│   │   ├── RedEnvelopeTree.tsx
│   │   └── PrizeModal.tsx
│   ├── lib/
│   │   └── mongodb.ts        # MongoDB connection
│   └── models/
│       └── Game.ts           # Mongoose models
├── .env.local                # Environment variables
├── next.config.ts            # Next.js config
├── tailwind.config.ts        # Tailwind config
└── package.json
```

## 🎮 Hướng dẫn sử dụng

### Cho người chơi:

1. Truy cập trang chủ
2. Nhập tên của bạn
3. Nhấn "Bắt Đầu"
4. Chọn một lì xì trên cây để mở
5. Xem phần thưởng bạn nhận được!
6. Nhấn "Chơi Lại" để chơi tiếp

### Cho Admin:

1. Truy cập `/admin`
2. Đăng nhập với username và password (mặc định: admin/admin123)
3. **Tab "Kết quả"**: Xem thống kê và danh sách người chơi
4. **Tab "Cấu hình phần thưởng"**: Thêm/xóa/sửa phần thưởng tùy ý
5. **Tab "Lời chúc tết"**: Quản lý danh sách lời chúc
6. Reset game khi cần thiết

## 🛠️ Công nghệ sử dụng

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB với Mongoose
- **Authentication**: Simple credential-based auth

## 🎨 Tính năng nổi bật

- ✅ Responsive design - hoạt động tốt trên mọi thiết bị
- ✅ Animations mượt mà với Tailwind CSS
- ✅ Real-time updates
- ✅ Secure admin panel
- ✅ Vietnamese language support
- ✅ Beautiful gradient UI với theme tết

## 📝 API Endpoints

- `GET /api/config` - Lấy cấu hình game
- `POST /api/config` - Cập nhật cấu hình game
- `POST /api/play` - Chơi game (mở lì xì)
- `GET /api/results` - Lấy kết quả
- `POST /api/reset` - Reset game
- `POST /api/admin/login` - Đăng nhập admin

## 🔒 Bảo mật

- Thay đổi `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong `.env.local`
- Thay đổi `JWT_SECRET` thành một chuỗi ngẫu nhiên phức tạp
- Không commit file `.env.local` lên git
- Sử dụng MongoDB Atlas với IP whitelist

## 📦 Build cho production

```bash
npm run build
npm start
```

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Hãy tạo issue hoặc pull request.

## 📄 License

MIT License

## 🎉 Chúc mừng năm mới!

Chúc bạn có một năm mới tràn đầy may mắn và thành công! 🧧✨
