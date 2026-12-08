const Category = require("../models/Category");
const Product = require("../models/Product");
const asyncHandler = require("../middlewares/asyncHandler");
const { buildSearchFilter } = require("../utils/search");

// Kiểm tra tên danh mục đã được dùng bởi danh mục khác chưa.
const isNameTaken = (name, excludeId) =>
  Category.exists(excludeId ? { name, _id: { $ne: excludeId } } : { name });

// GET /api/category
const getAllCategories = asyncHandler(async (req, res) => {
  res.json(await Category.find());
});

// POST /api/category
const createCategory = asyncHandler(async (req, res) => {
  const { name, status } = req.body;

  if (await isNameTaken(name)) {
    return res.status(400).json({ message: "Category name already exists" });
  }

  const category = await Category.create({ name, status });
  res.status(201).json(category);
});

// PUT /api/category/:id
const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, status } = req.body;

  if (await isNameTaken(name, id)) {
    return res.status(400).json({ message: "Category name already exists" });
  }

  const category = await Category.findByIdAndUpdate(
    id,
    { name, status },
    { new: true, runValidators: true }
  );
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  res.json(category);
});

// DELETE /api/category/:id  (không cho xoá nếu còn sản phẩm thuộc danh mục)
const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (await Product.exists({ category_id: id })) {
    return res.status(400).json({
      message: "Cannot delete category as it is associated with products",
    });
  }

  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  res.json({ message: "Category deleted successfully" });
});

// GET /api/category/search?query=
const searchCategories = asyncHandler(async (req, res) => {
  const filter = buildSearchFilter(["name"], req.query.query);
  res.json(await Category.find(filter).populate("createdBy updatedBy"));
});

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  searchCategories,
};
