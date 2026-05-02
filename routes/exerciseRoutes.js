const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const {
  createExercise,
  getExercises,
  getExerciseById,
  updateExercise,
  deleteExercise,
} = require("../controllers/exerciseController");

// Tất cả routes Exercise đều PRIVATE
router.use(protect);

// GET  /api/exercises?page=1&limit=10&sort=-createdAt — pagination + sorting
// POST /api/exercises — tạo exercise mới
router.route("/").get(getExercises).post(createExercise);

// GET    /api/exercises/:id — lấy 1 (có populate 3 lớp)
// PUT    /api/exercises/:id — cập nhật (kiểm tra ownership)
// DELETE /api/exercises/:id — xóa (kiểm tra ownership)
router
  .route("/:id")
  .get(getExerciseById)
  .put(updateExercise)
  .delete(deleteExercise);

module.exports = router;
