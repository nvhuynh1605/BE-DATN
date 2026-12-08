const express = require("express");
const category = require("../controllers/CategoryController");

const router = express.Router();

router.get("/category", category.getAllCategories);
router.get("/category/search", category.searchCategories);
router.post("/category", category.createCategory);
router.put("/category/:id", category.updateCategory);
router.delete("/category/:id", category.deleteCategory);

module.exports = router;
