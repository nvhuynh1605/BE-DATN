const User = require("../models/User");
const asyncHandler = require("../middlewares/asyncHandler");
const { signToken } = require("../middlewares/auth");
const { STATUS } = require("../constants/status");
const { buildSearchFilter } = require("../utils/search");

// POST /api/user/login
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const user = await User.findOne({ username });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }
  if (user.status === STATUS.INACTIVE) {
    return res.status(403).json({ message: "Your account is inactive. Please contact support." });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  res.json({ token: signToken(user._id), userId: user._id, role: user.role });
});

// POST /api/user/register
const register = asyncHandler(async (req, res) => {
  const { username, email, password, phoneNum, role } = req.body;

  if (await User.exists({ username })) {
    return res.status(400).json({ message: "User already exists" });
  }

  // Mật khẩu được hash tự động trong pre-save hook của model.
  await User.create({ username, email, password, phoneNum, role });

  res.status(201).json({ message: "User created successfully" });
});

// GET /api/user
const getAllUsers = asyncHandler(async (req, res) => {
  res.json(await User.find());
});

// GET /api/user/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(user);
});

// PUT /api/user/update/:id  (multipart, field ảnh: "avatar")
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { username, email, phoneNum, role, status, currentPassword, newPassword } = req.body;

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (username && username !== user.username) {
    const isTaken = await User.exists({ username, _id: { $ne: id } });
    if (isTaken) {
      return res.status(400).json({ message: "Username already exists" });
    }
    user.username = username;
  }

  if (currentPassword && newPassword) {
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }
    user.password = newPassword; // Được hash trong pre-save hook
  }

  if (req.file) user.avatar = req.file.path;
  if (email) user.email = email;
  if (phoneNum) user.phoneNum = phoneNum;
  if (role !== undefined) user.role = role;
  if (status !== undefined) user.status = status;

  await user.save();

  res.json({ message: "User updated successfully", user });
});

// DELETE /api/user/delete/:id
const deleteUser = asyncHandler(async (req, res) => {
  const deletedUser = await User.findByIdAndDelete(req.params.id);
  if (!deletedUser) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json({ message: "User deleted successfully" });
});

// GET /api/user/search?query=
const searchUsers = asyncHandler(async (req, res) => {
  const filter = buildSearchFilter(["username", "phoneNum", "email"], req.query.query);
  res.json(await User.find(filter));
});

module.exports = {
  login,
  register,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  searchUsers,
};
