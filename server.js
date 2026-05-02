// Load .env TRƯỚC KHI import bất cứ thứ gì khác
require("dotenv").config();
const validateEnv = require("./config/validateEnv");
validateEnv();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

// ── Import routes ─────────────────────────────────────────────────
const authRoutes = require("./routes/authRoutes");
const muscleGroupRoutes = require("./routes/muscleGroupRoutes");
const workoutPlanRoutes = require("./routes/workoutPlanRoutes");
const exerciseRoutes = require("./routes/exerciseRoutes");

const app = express();

if (process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

// ─────────────────────────────────────────────
// GLOBAL MIDDLEWARE
// ─────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim())
      : true,
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

// ─────────────────────────────────────────────
// BASE ROUTE — Health check
// ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🏋️ Personal Fitness API is running",
    version: "1.0.0",
    endpoints: {
      auth: "POST /api/auth/register | POST /api/auth/login | GET /api/auth/me",
      muscleGroups:
        "GET /api/musclegroups (public) | POST/PUT/DELETE (authenticated)",
      plans: "/api/plans (Private — owner only)",
      exercises:
        "/api/exercises (Private — pagination + sorting + populate)",
    },
  });
});

// ─────────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/musclegroups", muscleGroupRoutes);
app.use("/api/plans", workoutPlanRoutes);
app.use("/api/exercises", exerciseRoutes);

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
// KHỞI ĐỘNG SERVER (sau khi MongoDB kết nối xong)
// ─────────────────────────────────────────────
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log(
      `🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
    );
  });

  process.on("unhandledRejection", (err) => {
    console.error(`❌ Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = app;
