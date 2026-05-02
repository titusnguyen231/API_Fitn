const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const {
  createMuscleGroup,
  getMuscleGroups,
  getMuscleGroupById,
  updateMuscleGroup,
  deleteMuscleGroup,
} = require("../controllers/muscleGroupController");

// GET công khai; POST / PUT / DELETE cần đăng nhập

// GET  /api/musclegroups — lấy tất cả
// POST /api/musclegroups — tạo mới (private)
router.route("/").get(getMuscleGroups).post(protect, createMuscleGroup);

// GET    /api/musclegroups/:id — lấy 1 theo ID
// PUT    /api/musclegroups/:id — cập nhật (private)
// DELETE /api/musclegroups/:id — xóa (private)
router
  .route("/:id")
  .get(getMuscleGroupById)
  .put(protect, updateMuscleGroup)
  .delete(protect, deleteMuscleGroup);

module.exports = router;
