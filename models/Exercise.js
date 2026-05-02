const mongoose = require("mongoose");

// ─────────────────────────────────────────────
// EXERCISE MODEL
// Bài tập cụ thể nằm trong 1 WorkoutPlan
// Ownership kiểm tra qua workoutPlan.creator
// Ví dụ: "Bench Press — 4 sets x 10 reps x 80kg"
// ─────────────────────────────────────────────
const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Exercise name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    sets: {
      type: Number,
      required: [true, "Number of sets is required"],
      min: [1, "Sets must be at least 1"],
    },
    reps: {
      type: Number,
      required: [true, "Number of reps is required"],
      min: [1, "Reps must be at least 1"],
    },
    weight: {
      type: Number,
      default: 0,           // bài không dùng tạ (plank, pull-up) thì để 0
      min: [0, "Weight cannot be negative"],
    },
    muscleGroup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MuscleGroup",   // .populate('muscleGroup') để lấy chi tiết
      required: [true, "Muscle group is required"],
    },
    workoutPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkoutPlan",   // .populate('workoutPlan') để lấy chi tiết + kiểm tra owner
      required: [true, "Workout plan is required"],
    },
  },
  { timestamps: true }     // createdAt dùng để sort mới nhất trước
);

module.exports = mongoose.model("Exercise", exerciseSchema);
