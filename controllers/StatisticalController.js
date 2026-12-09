const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../middlewares/asyncHandler");
const { STATUS, ORDER_STATUS, ORDER_STATUS_LABEL } = require("../constants/status");
const { startOfDay, daysAgo } = require("../utils/date");

// Mọi thống kê doanh thu đều bỏ qua đơn đã huỷ.
const NOT_CANCELLED = { status: { $ne: ORDER_STATUS.CANCELLED } };

async function sumOrderAmount(extraMatch = {}) {
  const [result] = await Order.aggregate([
    { $match: { ...NOT_CANCELLED, ...extraMatch } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result?.total || 0;
}

const toDateKey = (date) => date.toISOString().split("T")[0]; // YYYY-MM-DD

// GET /api/total-amount
const totalAmount = asyncHandler(async (req, res) => {
  res.json({ totalAmount: await sumOrderAmount() });
});

// GET /api/total-amount-month?month=&year=
const totalAmountMonth = asyncHandler(async (req, res) => {
  const month = parseInt(req.query.month, 10);
  const year = parseInt(req.query.year, 10);

  if (Number.isNaN(month) || Number.isNaN(year)) {
    return res.status(400).json({ message: "Month and year are required" });
  }

  const orderDate = { $gte: new Date(year, month - 1, 1), $lt: new Date(year, month, 1) };
  res.json({ month, year, totalAmount: await sumOrderAmount({ orderDate }) });
});

// GET /api/income-stats  -> [{ month, totalIncome }]
const incomeStats = asyncHandler(async (req, res) => {
  const stats = await Order.aggregate([
    { $match: NOT_CANCELLED },
    { $group: { _id: { $month: "$orderDate" }, totalIncome: { $sum: "$amount" } } },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, month: "$_id", totalIncome: { $round: ["$totalIncome", 0] } } },
  ]);
  res.json(stats);
});

// GET /api/orders/statistics  -> số đơn mỗi ngày trong 10 ngày gần nhất
const getOrderStatistics = asyncHandler(async (req, res) => {
  const DAYS = 10;

  const counts = await Order.aggregate([
    { $match: { ...NOT_CANCELLED, orderDate: { $gte: startOfDay(daysAgo(DAYS - 1)) } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$orderDate" } },
        count: { $sum: 1 },
      },
    },
  ]);
  const countByDate = Object.fromEntries(counts.map(({ _id, count }) => [_id, count]));

  // Đủ 10 ngày, ngày không có đơn thì count = 0
  const result = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const date = toDateKey(daysAgo(i));
    result.push({ date, count: countByDate[date] || 0 });
  }

  res.json(result);
});

// GET /api/orders/status-statistics  -> [{ status: "Đã hủy", count }]
const getOrderStatusStatistics = asyncHandler(async (req, res) => {
  const groups = await Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);

  res.json(
    groups.map(({ _id, count }) => ({
      status: ORDER_STATUS_LABEL[_id] || "Không xác định",
      count,
    }))
  );
});

// GET /api/statistics  -> số liệu tổng quan cho dashboard admin
const statistics = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalProducts, totalOrders, total, currentMonthTotal] = await Promise.all([
    Product.countDocuments({ status: { $ne: STATUS.INACTIVE } }),
    Order.countDocuments(NOT_CANCELLED),
    sumOrderAmount(),
    sumOrderAmount({ orderDate: { $gte: startOfMonth } }),
  ]);

  res.json({
    totalProducts,
    totalOrders,
    totalAmount: Math.round(total),
    currentMonthTotalAmount: Math.round(currentMonthTotal),
  });
});

module.exports = {
  totalAmount,
  totalAmountMonth,
  incomeStats,
  getOrderStatistics,
  getOrderStatusStatistics,
  statistics,
};
