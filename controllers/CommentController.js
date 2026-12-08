const Comment = require("../models/Comment");
const asyncHandler = require("../middlewares/asyncHandler");

// GET /api/comment
const getAllComments = asyncHandler(async (req, res) => {
  res.json(await Comment.find().populate("user").populate("product"));
});

// GET /api/comment/user/:userId
const getCommentsByUserId = asyncHandler(async (req, res) => {
  res.json(await Comment.find({ user: req.params.userId }).populate("user"));
});

// GET /api/comment/product/:productId
const getCommentsByProductId = asyncHandler(async (req, res) => {
  res.json(await Comment.find({ product: req.params.productId }).populate("user"));
});

// POST /api/comment
const createComment = asyncHandler(async (req, res) => {
  const { userId, product, content } = req.body;
  const comment = await Comment.create({ user: userId, product, content });
  res.status(201).json(comment);
});

// PUT /api/comment/:id
const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findByIdAndUpdate(
    req.params.id,
    { content: req.body.content },
    { new: true, runValidators: true }
  ).populate("user");

  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }
  res.json(comment);
});

// DELETE /api/comment/:id
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }
  res.json({ message: "Comment deleted successfully" });
});

module.exports = {
  getAllComments,
  getCommentsByUserId,
  getCommentsByProductId,
  createComment,
  updateComment,
  deleteComment,
};
