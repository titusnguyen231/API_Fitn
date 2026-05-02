const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ─────────────────────────────────────────────
// USER MODEL
// - Password tự động hash qua pre-save hook (bcryptjs)
// - Có method matchPassword() để so sánh khi login
// - Có method generateToken() để tạo JWT
// ─────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,         // không cho 2 user cùng email
      lowercase: true,      // tự chuyển thành chữ thường
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"], // validate format email
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,        // KHÔNG bao giờ trả password về trong query mặc định
    },
  },
  { timestamps: true }
);

// ─────────────────────────────────────────────
// PRE-SAVE HOOK: Hash password trước khi lưu
// Chỉ hash lại khi password bị thay đổi (isModified)
// ─────────────────────────────────────────────
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// So sánh password nhập vào với hash trong DB — dùng khi login
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Tạo JWT — payload chỉ chứa id để bảo mật
userSchema.methods.generateToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });
};

module.exports = mongoose.model("User", userSchema);
