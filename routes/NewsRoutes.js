const express = require("express");
const upload = require("../config/upload");
const news = require("../controllers/NewsController");

const router = express.Router();

router.get("/news", news.getAllNews);
router.get("/news/search", news.searchNews); // phải đứng trước /news/:id
router.get("/news/:id", news.getNewsById);
router.post("/news", upload.single("image"), news.createNews);
router.put("/news/:id", upload.single("image"), news.updateNews);
router.delete("/news/:id", news.deleteNews);

module.exports = router;
