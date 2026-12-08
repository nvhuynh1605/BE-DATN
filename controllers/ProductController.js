const Product = require("../models/Product");
const asyncHandler = require("../middlewares/asyncHandler");
const { buildSearchFilter, containsKeyword } = require("../utils/search");
const { parseDateRange } = require("../utils/date");

const calcCurrentPrice = (price, sale) => Number(price) * (1 - (Number(sale) || 0) / 100);

// Lấy các field được phép ghi từ request body (+ ảnh upload nếu có).
function getProductData(req) {
  const { name, author, des, price, sale, quantity, category_id, sold, publishingHouse, status } =
    req.body;

  const data = {
    name,
    author,
    des,
    price,
    sale,
    quantity,
    category_id,
    sold,
    publishingHouse,
    status,
    currentPrice: calcCurrentPrice(price, sale),
  };
  if (req.file) data.image_url = req.file.path;
  return data;
}

const isNameTaken = (name, excludeId) =>
  Product.exists(excludeId ? { name, _id: { $ne: excludeId } } : { name });

// GET /api/products
const getAllProducts = asyncHandler(async (req, res) => {
  res.json(await Product.find().populate("category_id").populate("createdBy"));
});

// GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("category_id");
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});

// GET /api/products/category/:category_id
const getProductsByCategoryId = asyncHandler(async (req, res) => {
  const products = await Product.find({ category_id: req.params.category_id }).populate(
    "category_id"
  );
  res.json(products);
});

// POST /api/products  (multipart, field ảnh: "image")
const createProduct = asyncHandler(async (req, res) => {
  const data = getProductData(req);

  if (await isNameTaken(data.name)) {
    return res.status(400).json({ message: "Product with the same name already exists" });
  }

  const product = await Product.create(data);
  res.status(201).json(product);
});

// PUT /api/products/:id  (multipart, ảnh không bắt buộc)
const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = getProductData(req);

  if (await isNameTaken(data.name, id)) {
    return res.status(400).json({ message: "Another product with the same name already exists" });
  }

  const product = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json(product);
});

// DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  res.json({ message: "Product deleted successfully" });
});

// GET /api/products/search?query=  (tìm theo tên / tác giả, dùng cho trang khách)
const searchProducts = asyncHandler(async (req, res) => {
  const filter = buildSearchFilter(["name", "author"], req.query.query);
  res.json(await Product.find(filter));
});

// GET /api/products/admin/search?query=  (tìm thêm theo tên danh mục, dùng cho admin)
const searchProductsWithCategory = asyncHandler(async (req, res) => {
  const keyword = containsKeyword(req.query.query);

  const products = await Product.aggregate([
    {
      $lookup: {
        from: "categories",
        localField: "category_id",
        foreignField: "_id",
        as: "category_id",
      },
    },
    {
      $match: {
        $or: [{ name: keyword }, { author: keyword }, { "category_id.name": keyword }],
      },
    },
    { $unwind: { path: "$category_id", preserveNullAndEmptyArrays: true } },
  ]);

  res.json(products);
});

// POST /api/products/filterCreatedDate  body: { startDate, endDate }
const filterByCreatedDate = asyncHandler(async (req, res) => {
  const createdAt = parseDateRange(req.body);
  if (!createdAt) {
    return res.status(400).json({ message: "Invalid startDate or endDate" });
  }

  res.json(await Product.find({ createdAt }).populate("category_id"));
});

module.exports = {
  getAllProducts,
  getProductById,
  getProductsByCategoryId,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
  searchProductsWithCategory,
  filterByCreatedDate,
};
