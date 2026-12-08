const mongoose = require("mongoose");

const { ObjectId } = mongoose.Schema.Types;

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User" }, // Có thể trống nếu khách chưa đăng nhập
    email: { type: String, required: true },
    phoneNum: { type: String, required: true },
    content: { type: String, required: true },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
