const mongoose = require("mongoose");

// ─────────────────────────────────────────────
// WORKOUT PLAN MODEL
// Mỗi plan thuộc về 1 user (creator)
// Privacy: user chỉ thấy/sửa/xóa plans của chính mình
// ─────────────────────────────────────────────
const workoutPlanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Workout plan title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    goal: {
      type: String,
      trim: true,
      default: "",          // ví dụ: "Build muscle", "Lose weight"
      maxlength: [200, "Goal cannot exceed 200 characters"],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",          // ref cho phép dùng .populate()
      required: [true, "Creator is required"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkoutPlan", workoutPlanSchema);
