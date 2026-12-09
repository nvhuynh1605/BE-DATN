const mongoose = require("mongoose");
const Product = require("../models/Product");

/**
 * Trừ tồn kho và cộng số lượng đã bán sau khi đặt hàng.
 * @param {{ productId: string, quantity: number }[]} items
 */
async function decreaseStock(items) {
  for (const { productId, quantity } of items) {
    if (!mongoose.isValidObjectId(productId)) {
      console.warn(`Invalid product id in order: ${productId}`);
      continue;
    }

    const product = await Product.findById(productId);
    if (!product) {
      console.warn(`Product with ID ${productId} not found.`);
      continue;
    }

    const amount = Number(quantity) || 0;
    product.quantity = Math.max(0, product.quantity - amount);
    product.sold += amount;
    await product.save();
  }
}

module.exports = { decreaseStock };
