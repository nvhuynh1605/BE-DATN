const paypal = require("paypal-rest-sdk");

paypal.configure({
  mode: process.env.PAYPAL_MODE || "sandbox",
  client_id: process.env.PAYPAL_CLIENT_ID,
  client_secret: process.env.PAYPAL_CLIENT_SECRET,
});

// SDK của PayPal dùng callback, bọc lại thành Promise để dùng được với async/await.
const createPayment = (paymentJson) =>
  new Promise((resolve, reject) => {
    paypal.payment.create(paymentJson, (error, payment) =>
      error ? reject(error) : resolve(payment)
    );
  });

const executePayment = (paymentId, executeJson) =>
  new Promise((resolve, reject) => {
    paypal.payment.execute(paymentId, executeJson, (error, payment) =>
      error ? reject(error) : resolve(payment)
    );
  });

module.exports = { createPayment, executePayment };
