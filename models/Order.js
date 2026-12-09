const mongoose = require("mongoose");
const { ORDER_STATUS } = require("../constants/status");

const { ObjectId } = mongoose.Schema.Types;

// Lưu bản sao thông tin sản phẩm tại thời điểm đặt hàng (giá có thể thay đổi sau này).
const orderItemSchema = new mongoose.Schema({
  product_id: String,
  name: String,
  author: String,
  category_id: String,
  des: String,
  price: Number,
  quantity: Number,
  sold: Number,
  sale: Number,
  currentPrice: Number,
  image_url: String,
  buyQuantity: Number,
});

const orderSchema = new mongoose.Schema(
  {
    userId: { type: ObjectId, ref: "User" },
    products: [orderItemSchema],
    amount: { type: Number, required: true }, // Tổng tiền (VND)
    status: { type: Number, default: ORDER_STATUS.PROCESSING },

    // Thông tin người nhận
    fullName: String,
    phoneNum: String,
    address: String,
    note: String,

    // Chỉ có với đơn thanh toán PayPal
    paymentId: String,
    payerId: String,
    email: String,
    currency: String,

    orderDate: { type: Date, default: Date.now },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

module.exports = mongoose.model("Order", orderSchema);
