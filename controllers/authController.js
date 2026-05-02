const User = require("../models/User");

// ─────────────────────────────────────────────
// HELPER: Gửi response kèm JWT token
// Dùng chung cho cả register và login (DRY)
// ─────────────────────────────────────────────
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.generateToken();
  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};

// ─────────────────────────────────────────────
// @desc    Đăng ký tài khoản mới
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate các trường bắt buộc
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Kiểm tra email đã được đăng ký chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Password tự động hash qua pre-save hook trong User model
    const user = await User.create({ name, email, password });

    // 201 Created — tạo tài nguyên mới thành công
    sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error); // Chuyển cho global error handler
  }
};

// ─────────────────────────────────────────────
// @desc    Đăng nhập
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Phải dùng .select("+password") vì password có select:false trong schema
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      // Trả thông báo chung để tránh lộ thông tin (email có tồn tại hay không)
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy thông tin user đang đăng nhập
// @route   GET /api/auth/me
// @access  Private
// ─────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    // req.user đã được gắn bởi protect middleware
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getMe };
