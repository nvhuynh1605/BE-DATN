const Order = require("../models/Order");
const asyncHandler = require("../middlewares/asyncHandler");
const paypal = require("../config/paypal");
const { decreaseStock } = require("../services/inventory");
const { ORDER_STATUS } = require("../constants/status");
const { USD_TO_VND_RATE, CLIENT_URL } = require("../constants/payment");
const { buildSearchFilter } = require("../utils/search");
const { parseDateRange, startOfDay, endOfDay, daysAgo } = require("../utils/date");

const calcOrderAmount = (items) =>
  items.reduce((total, item) => total + Number(item.currentPrice) * Number(item.buyQuantity), 0);

const toStockItems = (items) =>
  items.map((item) => ({ productId: item.product_id, quantity: Number(item.buyQuantity) }));

// Top sản phẩm bán chạy (theo tổng buyQuantity) trong các đơn thoả `match`.
const aggregateTopSelling = (match, limit) => {
  const pipeline = [
    { $match: match },
    { $unwind: "$products" },
    {
      $group: {
        _id: "$products.product_id",
        name: { $first: "$products.name" },
        totalQuantity: { $sum: "$products.buyQuantity" },
        currentPrice: { $first: "$products.currentPrice" },
      },
    },
    { $sort: { totalQuantity: -1 } },
  ];
  if (limit) pipeline.push({ $limit: limit });
  return Order.aggregate(pipeline);
};

// ---------- CRUD ----------

// GET /api/order
const getAllOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find().populate("userId"));
});

// GET /api/order/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json(order);
});

// GET /api/order/user/:userId
const getOrdersByUserId = asyncHandler(async (req, res) => {
  res.json(await Order.find({ userId: req.params.userId }));
});

// POST /api/order  (đơn COD hoặc admin tạo tay)
const createOrder = asyncHandler(async (req, res) => {
  const { products, amount, status, fullName, address, phoneNum, note, orderDate, userId } =
    req.body;

  if (!Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ message: "Order must contain at least one product" });
  }

  const totalAmount = amount ? Number(amount) : calcOrderAmount(products);
  if (Number.isNaN(totalAmount)) {
    return res.status(400).json({ message: "Invalid product price or quantity" });
  }

  const order = await Order.create({
    products,
    amount: totalAmount,
    status,
    fullName,
    address,
    phoneNum,
    note,
    orderDate: orderDate || Date.now(),
    userId,
  });

  await decreaseStock(toStockItems(products));

  res.status(201).json(order);
});

// PUT /api/order/:id
const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json(order);
});

// DELETE /api/order/:id
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  res.json({ message: "Order deleted successfully" });
});

// GET /api/order/search?query=&userId=
const searchOrders = asyncHandler(async (req, res) => {
  const { query, userId } = req.query;
  if (!query) {
    return res.status(400).json({ message: "Keyword is required for searching." });
  }

  const filter = buildSearchFilter(
    ["paymentId", "products.name", "fullName", "phoneNum", "address", "note"],
    query
  );
  if (userId) filter.userId = userId;

  res.json(await Order.find(filter));
});

// POST /api/order/filterOrderDate  body: { startDate, endDate }
const filterByOrderDate = asyncHandler(async (req, res) => {
  const orderDate = parseDateRange(req.body);
  if (!orderDate) {
    return res.status(400).json({ message: "Invalid startDate or endDate" });
  }
  res.json(await Order.find({ orderDate }));
});

// ---------- Bán chạy ----------

// GET /api/top-selling-products  (toàn thời gian)
const getBestSelling = asyncHandler(async (req, res) => {
  res.json(await aggregateTopSelling({}));
});

// GET /api/top-week  (top 5 trong 7 ngày gần nhất)
const getTopSellingWeek = asyncHandler(async (req, res) => {
  const lastSevenDays = { $gte: startOfDay(daysAgo(6)), $lte: endOfDay() };
  const products = await aggregateTopSelling({ orderDate: lastSevenDays }, 5);

  // FE đang đọc field `productName`
  res.json(products.map(({ name, ...rest }) => ({ ...rest, productName: name })));
});

// ---------- Thanh toán PayPal ----------

// POST /api/create-payment  body: { products: [{ product_id, name, currentPrice (USD), buyQuantity }] }
const createPayment = asyncHandler(async (req, res) => {
  const { products = [] } = req.body;
  const total = calcOrderAmount(products).toFixed(2);

  const payment = await paypal.createPayment({
    intent: "sale",
    payer: { payment_method: "paypal" },
    redirect_urls: {
      return_url: `${CLIENT_URL}/payment-detail?type=success`,
      cancel_url: `${CLIENT_URL}/payment-detail?type=fail`,
    },
    transactions: [
      {
        amount: { currency: "USD", total },
        item_list: {
          items: products.map((product) => ({
            sku: product.product_id,
            name: product.name,
            price: Number(product.currentPrice).toFixed(2),
            currency: "USD",
            quantity: product.buyQuantity,
          })),
        },
        description: "Thanh toán các sản phẩm trong giỏ hàng",
      },
    ],
  });

  const approvalUrl = payment.links.find((link) => link.rel === "approval_url")?.href;
  res.json({ approvalUrl });
});

// GET /api/execute-payment?paymentId=&PayerID=&userId=&fullName=&address=&phoneNum=&note=
// PayPal redirect về FE, FE gọi API này để xác nhận thanh toán và tạo đơn hàng.
const executePayment = asyncHandler(async (req, res) => {
  const { paymentId, PayerID, userId, fullName, address, note, phoneNum } = req.query;

  const existingOrder = await Order.findOne({ paymentId });
  if (existingOrder) {
    return res.status(400).json({ message: "Order already processed.", order: existingOrder });
  }

  let payment;
  try {
    payment = await paypal.executePayment(paymentId, { payer_id: PayerID });
  } catch (error) {
    console.error("PayPal Error:", error.response);
    return res.status(500).json({ message: "Error executing payment", error: error.response });
  }

  const [transaction] = payment.transactions;
  const toVnd = (usd) => Number(usd) * USD_TO_VND_RATE;

  const products = transaction.item_list.items.map((item) => ({
    product_id: item.sku,
    name: item.name,
    price: toVnd(item.price),
    currentPrice: toVnd(item.price),
    buyQuantity: Number(item.quantity),
  }));

  const order = await Order.create({
    userId,
    paymentId: payment.id,
    payerId: payment.payer.payer_info.payer_id,
    email: payment.payer.payer_info.email,
    amount: toVnd(transaction.amount.total),
    currency: transaction.amount.currency,
    products,
    fullName,
    address,
    phoneNum,
    note,
    status: ORDER_STATUS.PAID,
  });

  await decreaseStock(toStockItems(products));

  res.json({ message: "Payment successful, order saved.", order });
});

module.exports = {
  getAllOrders,
  getOrderById,
  getOrdersByUserId,
  createOrder,
  updateOrder,
  deleteOrder,
  searchOrders,
  filterByOrderDate,
  getBestSelling,
  getTopSellingWeek,
  createPayment,
  executePayment,
};
