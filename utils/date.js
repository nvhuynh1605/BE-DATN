const startOfDay = (date = new Date()) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const endOfDay = (date = new Date()) => {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
};

const daysAgo = (days) => {
  const result = new Date();
  result.setDate(result.getDate() - days);
  return result;
};

const isValidDate = (date) => date instanceof Date && !Number.isNaN(date.getTime());

// Đọc khoảng ngày { startDate, endDate } từ request. Trả về null nếu không hợp lệ.
const parseDateRange = ({ startDate, endDate }) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (!isValidDate(start) || !isValidDate(end)) return null;
  return { $gte: startOfDay(start), $lte: endOfDay(end) };
};

module.exports = { startOfDay, endOfDay, daysAgo, parseDateRange };
