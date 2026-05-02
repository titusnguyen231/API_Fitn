const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getMe } = require("../controllers/authController");
const protect = require("../middleware/protect");
const authLimiter = require("../middleware/rateLimitAuth");

// POST /api/auth/register — tạo tài khoản mới
router.post("/register", authLimiter, registerUser);

// POST /api/auth/login — đăng nhập, nhận token
router.post("/login", authLimiter, loginUser);

// GET /api/auth/me — xem thông tin bản thân (cần đăng nhập)
router.get("/me", protect, getMe);

module.exports = router;
