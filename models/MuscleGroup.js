const mongoose = require("mongoose");

// ─────────────────────────────────────────────
// MUSCLE GROUP MODEL — dữ liệu công khai
// Ví dụ: "Chest", "Back", "Legs", "Core", "Shoulders"
// ─────────────────────────────────────────────
const muscleGroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Muscle group name is required"],
      unique: true,         // không trùng tên
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",          // không bắt buộc nhập
      maxlength: [300, "Description cannot exceed 300 characters"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MuscleGroup", muscleGroupSchema);
