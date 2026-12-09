// Gom tất cả route, được mount dưới prefix /api trong app.js.
const express = require("express");

const router = express.Router();

router.use(require("./UserRoutes"));
router.use(require("./CategoryRoutes"));
router.use(require("./ProductRoutes"));
router.use(require("./OrderRoutes"));
router.use(require("./CommentRoutes"));
router.use(require("./FeedbackRoutes"));
router.use(require("./NewsRoutes"));
router.use(require("./StatisticalRoutes"));

module.exports = router;
