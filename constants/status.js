// Trạng thái dùng chung cho User / Product / Category / News.
const STATUS = {
  INACTIVE: 0,
  ACTIVE: 1,
};

const ORDER_STATUS = {
  CANCELLED: 0,
  PROCESSING: 1,
  PAID: 2,
  DELIVERED: 3,
};

const ORDER_STATUS_LABEL = {
  [ORDER_STATUS.CANCELLED]: "Đã hủy",
  [ORDER_STATUS.PROCESSING]: "Đang xử lý",
  [ORDER_STATUS.PAID]: "Đã thanh toán",
  [ORDER_STATUS.DELIVERED]: "Đã giao hàng",
};

module.exports = { STATUS, ORDER_STATUS, ORDER_STATUS_LABEL };
