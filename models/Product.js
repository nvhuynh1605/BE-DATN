const mongoose = require("mongoose");
const { STATUS } = require("../constants/status");

const { ObjectId } = mongoose.Schema.Types;

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    author: String,
    category_id: { type: ObjectId, ref: "Category", required: true },
    des: String, // Mô tả
    price: { type: Number, required: true }, // Giá gốc
    sale: { type: Number, default: 0 }, // % giảm giá
    currentPrice: Number, // Giá sau giảm = price * (1 - sale / 100)
    quantity: { type: Number, required: true }, // Tồn kho
    sold: { type: Number, default: 0 }, // Đã bán
    image_url: String,
    status: { type: Number, default: STATUS.ACTIVE },
    publishingHouse: { type: String, default: "" }, // Nhà xuất bản
    createdBy: { type: ObjectId, ref: "User" },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
