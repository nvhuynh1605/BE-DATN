const express = require("express");
const order = require("../controllers/OrderController");

const router = express.Router();

router.get("/order", order.getAllOrders);
router.get("/order/search", order.searchOrders); // phải đứng trước /order/:id
router.get("/order/user/:userId", order.getOrdersByUserId);
router.get("/order/:id", order.getOrderById);
router.post("/order", order.createOrder);
router.put("/order/:id", order.updateOrder);
router.delete("/order/:id", order.deleteOrder);
router.post("/order/filterOrderDate", order.filterByOrderDate);

// Sản phẩm bán chạy
router.get("/top-selling-products", order.getBestSelling);
router.get("/top-week", order.getTopSellingWeek);

// Thanh toán PayPal
router.post("/create-payment", order.createPayment);
router.get("/execute-payment", order.executePayment);

module.exports = router;
