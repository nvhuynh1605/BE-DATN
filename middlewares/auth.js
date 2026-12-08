const jwt = require("jsonwebtoken");

const TOKEN_EXPIRES_IN = "12h";

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });

// Middleware xác thực JWT (header "Authorization: Bearer <token>").
// Hiện chưa gắn vào route nào; gắn vào route cần bảo vệ khi muốn bật xác thực.
function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token is missing" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) {
      return res.status(403).json({ message: "Invalid token" });
    }
    req.user = payload;
    next();
  });
}

module.exports = { signToken, authenticateToken };
