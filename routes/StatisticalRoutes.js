const express = require("express");
const stats = require("../controllers/StatisticalController");

const router = express.Router();

router.get("/statistics", stats.statistics);
router.get("/total-amount", stats.totalAmount);
router.get("/total-amount-month", stats.totalAmountMonth);
router.get("/income-stats", stats.incomeStats);
router.get("/orders/statistics", stats.getOrderStatistics);
router.get("/orders/status-statistics", stats.getOrderStatusStatistics);

module.exports = router;
