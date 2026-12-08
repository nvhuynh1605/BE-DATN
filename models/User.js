const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { STATUS } = require("../constants/status");

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  password: { type: String, required: true },
  email: String,
  phoneNum: String,
  role: String, // "superadmin" | "admin" | "" (người dùng thường)
  status: { type: Number, default: STATUS.ACTIVE }, // 0: bị khoá
  avatar: String,
});

// Tự động hash mật khẩu mỗi khi tạo mới hoặc đổi mật khẩu.
userSchema.pre("save", async function hashPassword() {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  }
});

userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// Không bao giờ trả mật khẩu (đã hash) về cho client, kể cả khi populate.
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
