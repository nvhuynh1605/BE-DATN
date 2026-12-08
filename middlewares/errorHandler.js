const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Lỗi dữ liệu đầu vào của Mongoose (sai kiểu, sai ObjectId...) trả 400, còn lại 500.
const CLIENT_ERROR_NAMES = ["ValidationError", "CastError"];

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const status = err.status || (CLIENT_ERROR_NAMES.includes(err.name) ? 400 : 500);

  if (status >= 500) console.error(err);

  res.status(status).json({ message: err.message || "Internal Server Error" });
};

module.exports = { notFound, errorHandler };
