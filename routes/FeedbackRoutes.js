const express = require("express");
const feedback = require("../controllers/FeedbackController");

const router = express.Router();

router.get("/feedback", feedback.getAllFeedback);
router.get("/feedback/search", feedback.searchFeedback);
router.get("/feedback/user/:userId", feedback.getFeedbackByUserId);
router.post("/feedback", feedback.createFeedback);
router.put("/feedback/:id", feedback.updateFeedback);
router.delete("/feedback/:id", feedback.deleteFeedback);

module.exports = router;
