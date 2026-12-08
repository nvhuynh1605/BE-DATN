const mongoose = require("mongoose");
const { STATUS } = require("../constants/status");

const { ObjectId } = mongoose.Schema.Types;

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    status: { type: Number, default: STATUS.ACTIVE },
    des: String,
    createdBy: { type: ObjectId, ref: "User" },
    updatedBy: { type: ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
