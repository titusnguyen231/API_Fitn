// Load .env TRƯỚC KHI import bất cứ thứ gì khác
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

// ── Import routes ─────────────────────────────────────────────────
const authRoutes        = require("./routes/authRoutes");
const muscleGroupRoutes = require("./routes/muscleGroupRoutes");
const workoutPlanRoutes = require("./routes/workoutPlanRoutes");
const exerciseRoutes    = require("./routes/exerciseRoutes");

// ── Kết nối MongoDB ───────────────────────────────────────────────
connectDB();

const app = express();

// ─────────────────────────────────────────────
// GLOBAL MIDDLEWARE
// ─────────────────────────────────────────────
app.use(express.json());                    // parse JSON body (POST, PUT)
app.use(express.urlencoded({ extended: false })); // parse form data

// ─────────────────────────────────────────────
// BASE ROUTE — Health check
// ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🏋️ Personal Fitness API is running",
    version: "1.0.0",
    endpoints: {
      auth:         "POST /api/auth/register | POST /api/auth/login | GET /api/auth/me",
      muscleGroups: "/api/musclegroups (Public CRUD)",
      plans:        "/api/plans (Private — owner only)",
      exercises:    "/api/exercises (Private — pagination + sorting + populate)",
    },
  });
});

// ─────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────
app.use("/api/auth",         authRoutes);
app.use("/api/musclegroups", muscleGroupRoutes);
app.use("/api/plans",        workoutPlanRoutes);
app.use("/api/exercises",    exerciseRoutes);

// ─────────────────────────────────────────────
// 404 HANDLER — route không tồn tại
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─────────────────────────────────────────────
// GLOBAL ERROR HANDLER — PHẢI ĐỂ CUỐI CÙNG
// Express nhận biết error middleware qua 4 tham số
// ─────────────────────────────────────────────
app.use(errorHandler);

// ─────────────────────────────────────────────
// KHỞI ĐỘNG SERVER
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

// Xử lý unhandled promise rejections — tránh server crash không kiểm soát
process.on("unhandledRejection", (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
