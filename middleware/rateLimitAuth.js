const rateLimit = require("express-rate-limit");

// Throttle auth endpoints to reduce brute-force / credential stuffing
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts — please try again later",
  },
});

module.exports = authLimiter;
