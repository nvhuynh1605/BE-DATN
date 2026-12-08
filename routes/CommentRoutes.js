const express = require("express");
const comment = require("../controllers/CommentController");

const router = express.Router();

router.get("/comment", comment.getAllComments);
router.get("/comment/user/:userId", comment.getCommentsByUserId);
router.get("/comment/product/:productId", comment.getCommentsByProductId);
router.post("/comment", comment.createComment);
router.put("/comment/:id", comment.updateComment);
router.delete("/comment/:id", comment.deleteComment);

module.exports = router;
