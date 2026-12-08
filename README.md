# DAT Backend

API cho website bán sách (Express + MongoDB). Mọi route nằm dưới prefix `/api`.

## Chạy

```bash
npm install
cp .env.example .env   # điền MONGO_URI, JWT_SECRET, Cloudinary, PayPal
npm run dev            # hoặc: npm start
```

## Cấu trúc

```
server.js            Đọc .env, kết nối MongoDB, mở cổng
app.js               Tạo Express app: middleware, /api routes, xử lý lỗi
config/              Kết nối DB, upload ảnh (Cloudinary), PayPal SDK
constants/           Trạng thái (user/product/order), tỉ giá USD → VND
models/              Mongoose schema
controllers/         Xử lý request cho từng tài nguyên
routes/              Khai báo URL → controller (routes/index.js gom tất cả)
services/            Logic dùng chung giữa các controller (trừ tồn kho)
middlewares/         asyncHandler, errorHandler, xác thực JWT
utils/               Hàm nhỏ: tạo điều kiện tìm kiếm, xử lý ngày
```

## Quy ước

- Controller bọc bằng `asyncHandler`, lỗi không lường trước sẽ được `errorHandler` trả về
  dạng `{ message }` (lỗi dữ liệu Mongoose → 400, còn lại → 500).
- API danh sách luôn trả mảng (rỗng nếu không có dữ liệu), không trả 404.
- Mật khẩu được hash trong `pre("save")` của model `User` và không bao giờ có trong response.
- Trạng thái đơn hàng: `0` đã huỷ, `1` đang xử lý, `2` đã thanh toán, `3` đã giao.
