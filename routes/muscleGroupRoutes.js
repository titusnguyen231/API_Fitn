const express = require("express");
const router = express.Router();
const {
  createMuscleGroup,
  getMuscleGroups,
  getMuscleGroupById,
  updateMuscleGroup,
  deleteMuscleGroup,
} = require("../controllers/muscleGroupController");

// Tất cả routes MuscleGroup đều PUBLIC — không cần đăng nhập

// GET  /api/musclegroups — lấy tất cả
// POST /api/musclegroups — tạo mới
router.route("/").get(getMuscleGroups).post(createMuscleGroup);

// GET    /api/musclegroups/:id — lấy 1 theo ID
// PUT    /api/musclegroups/:id — cập nhật
// DELETE /api/musclegroups/:id — xóa
router
  .route("/:id")
  .get(getMuscleGroupById)
  .put(updateMuscleGroup)
  .delete(deleteMuscleGroup);

module.exports = router;
