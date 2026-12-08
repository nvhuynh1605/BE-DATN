// PayPal chỉ nhận USD, giá trong hệ thống là VND.
const USD_TO_VND_RATE = 22000;

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

module.exports = { USD_TO_VND_RATE, CLIENT_URL };
