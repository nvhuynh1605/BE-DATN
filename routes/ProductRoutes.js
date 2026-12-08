const express = require("express");
const upload = require("../config/upload");
const product = require("../controllers/ProductController");

const router = express.Router();

router.get("/products", product.getAllProducts);
router.get("/products/search", product.searchProducts); // phải đứng trước /products/:id
router.get("/products/admin/search", product.searchProductsWithCategory);
router.get("/products/category/:category_id", product.getProductsByCategoryId);
router.get("/products/:id", product.getProductById);
router.post("/products", upload.single("image"), product.createProduct);
router.put("/products/:id", upload.single("image"), product.updateProduct);
router.delete("/products/:id", product.deleteProduct);
router.post("/products/filterCreatedDate", product.filterByCreatedDate);

module.exports = router;
