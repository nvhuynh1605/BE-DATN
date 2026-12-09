const mongoose = require("mongoose");
const { STATUS } = require("../constants/status");

const { ObjectId } = mongoose.Schema.Types;

const newsSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true }, // Người tạo
    title: { type: String, required: true },
    content: { type: String, required: true },
    image: String,
    status: { type: Number, default: STATUS.ACTIVE },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("News", newsSchema);
