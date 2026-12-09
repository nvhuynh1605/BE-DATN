// Escape ký tự đặc biệt để từ khoá người dùng nhập (vd: "C++", "(abc") không làm hỏng regex.
const escapeRegex = (text = "") => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const containsKeyword = (keyword) => ({ $regex: escapeRegex(keyword), $options: "i" });

// Tạo điều kiện: ít nhất một trong các field chứa từ khoá (không phân biệt hoa thường).
const buildSearchFilter = (fields, keyword) => ({
  $or: fields.map((field) => ({ [field]: containsKeyword(keyword) })),
});

module.exports = { escapeRegex, containsKeyword, buildSearchFilter };
