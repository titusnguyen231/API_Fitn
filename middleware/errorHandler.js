// ─────────────────────────────────────────────
// GLOBAL ERROR HANDLER MIDDLEWARE
// Đăng ký CUỐI CÙNG trong server.js (sau tất cả routes)
// Express nhận biết error middleware qua 4 tham số: (err, req, res, next)
//
// Tự động xử lý các lỗi phổ biến từ Mongoose và JWT:
//  - CastError        → 404 (ObjectId không hợp lệ)
//  - ValidationError  → 400 (schema validation thất bại)
//  - Duplicate key    → 400 (vi phạm unique constraint)
//  - JsonWebTokenError → 401
//  - TokenExpiredError → 401
// ─────────────────────────────────────────────
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Mongoose: ObjectId không hợp lệ (ví dụ /plans/abc-not-an-id)
  if (err.name === "CastError") {
    statusCode = 404;
    message = `Resource not found with id: ${err.value}`;
  }

  // Mongoose: Schema validation thất bại
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // MongoDB: Trùng unique field (ví dụ email đã tồn tại)
  if (err.code === 11000) {
    statusCode = 400;
    if (err.keyValue && typeof err.keyValue === "object") {
      const keys = Object.keys(err.keyValue);
      message =
        keys.length > 0
          ? `Duplicate value for field: ${keys[0]}`
          : "Duplicate value violates a unique constraint";
    } else {
      message = "Duplicate value violates a unique constraint";
    }
  }

  // JWT: Token sai định dạng
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }

  // JWT: Token hết hạn
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token has expired — please login again";
  }

  console.error(
    `[API Error] ${req.method} ${req.originalUrl} → ${statusCode}: ${message}`
  );
  if (
    err.stack &&
    (process.env.NODE_ENV === "development" || statusCode >= 500)
  ) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Chỉ hiện stack trace khi development để debug dễ hơn
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
