const News = require("../models/News");
const asyncHandler = require("../middlewares/asyncHandler");
const { buildSearchFilter } = require("../utils/search");

// GET /api/news
const getAllNews = asyncHandler(async (req, res) => {
  res.json(await News.find().populate("user").populate("updatedBy"));
});

// GET /api/news/:id
const getNewsById = asyncHandler(async (req, res) => {
  const news = await News.findById(req.params.id).populate("user");
  if (!news) {
    return res.status(404).json({ message: "News not found" });
  }
  res.json(news);
});

// POST /api/news  (multipart, field ảnh: "image")
const createNews = asyncHandler(async (req, res) => {
  const { user, title, content, status } = req.body;
  const image = req.file?.path;

  const news = await News.create({ user, title, content, status, image });
  res.status(201).json({ message: "News created successfully", news });
});

// PUT /api/news/:id  (multipart, ảnh không bắt buộc)
const updateNews = asyncHandler(async (req, res) => {
  const { user, title, content, status } = req.body;
  const update = { title, content, status, updatedBy: user };
  if (req.file) update.image = req.file.path;

  const news = await News.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!news) {
    return res.status(404).json({ message: "News not found" });
  }
  res.json({ message: "News updated successfully", news });
});

// DELETE /api/news/:id
const deleteNews = asyncHandler(async (req, res) => {
  const news = await News.findByIdAndDelete(req.params.id);
  if (!news) {
    return res.status(404).json({ message: "News not found" });
  }
  res.json({ message: "News deleted successfully", news });
});

// GET /api/news/search?query=
const searchNews = asyncHandler(async (req, res) => {
  const filter = buildSearchFilter(["title", "content"], req.query.query);
  res.json(await News.find(filter).populate("user"));
});

module.exports = {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  searchNews,
};
