// Bọc controller async để mọi lỗi được chuyển tới errorHandler, không cần try/catch ở từng hàm.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

module.exports = asyncHandler;
