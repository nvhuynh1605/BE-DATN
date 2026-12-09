const Feedback = require("../models/Feedback");
const User = require("../models/User");
const asyncHandler = require("../middlewares/asyncHandler");
const { containsKeyword } = require("../utils/search");

// GET /api/feedback
const getAllFeedback = asyncHandler(async (req, res) => {
  res.json(await Feedback.find().populate("user"));
});

// GET /api/feedback/user/:userId
const getFeedbackByUserId = asyncHandler(async (req, res) => {
  res.json(await Feedback.find({ user: req.params.userId }).populate("user"));
});

// POST /api/feedback
const createFeedback = asyncHandler(async (req, res) => {
  const { userId, content, email, phoneNum } = req.body;
  const feedback = await Feedback.create({ user: userId || undefined, content, email, phoneNum });
  res.status(201).json(feedback);
});

// PUT /api/feedback/:id
const updateFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findByIdAndUpdate(
    req.params.id,
    { content: req.body.content },
    { new: true, runValidators: true }
  ).populate("user");

  if (!feedback) {
    return res.status(404).json({ message: "Feedback not found" });
  }
  res.json(feedback);
});

// DELETE /api/feedback/:id
const deleteFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.findByIdAndDelete(req.params.id);
  if (!feedback) {
    return res.status(404).json({ message: "Feedback not found" });
  }
  res.json({ message: "Feedback deleted successfully" });
});

// GET /api/feedback/search?query=  (tìm theo nội dung hoặc username người gửi)
const searchFeedback = asyncHandler(async (req, res) => {
  const keyword = containsKeyword(req.query.query);
  const matchedUserIds = await User.find({ username: keyword }).distinct("_id");

  const feedback = await Feedback.find({
    $or: [{ content: keyword }, { user: { $in: matchedUserIds } }],
  }).populate("user");

  res.json(feedback);
});

module.exports = {
  getAllFeedback,
  getFeedbackByUserId,
  createFeedback,
  updateFeedback,
  deleteFeedback,
  searchFeedback,
};
