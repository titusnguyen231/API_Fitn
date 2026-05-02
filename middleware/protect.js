const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─────────────────────────────────────────────
// PROTECT MIDDLEWARE
// Bảo vệ các route private — kiểm tra JWT token
//
// Luồng xử lý:
//  1. Đọc Authorization header: "Bearer <token>"
//  2. Xác minh chữ ký JWT với JWT_SECRET
//  3. Tìm user trong DB theo id trong token
//  4. Gắn req.user để controller biết ai đang gọi
//
// Trả 401 nếu:
//  - Không có token
//  - Token sai / hết hạn
//  - User không còn tồn tại trong DB
// ─────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    let token;

    // Bước 1: Lấy token từ header Authorization
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized — no token provided",
      });
    }

    // Bước 2: Xác minh token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Bước 3: Gắn user vào request (không kèm password)
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized — user no longer exists",
      });
    }

    next(); // Cho phép đi tiếp vào controller
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized — token is invalid or expired",
    });
  }
};

module.exports = protect;
