const express = require("express");
const router = express.Router();
const protect = require("../middleware/protect");
const {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan,
} = require("../controllers/workoutPlanController");

// router.use(protect) → áp dụng middleware cho TẤT CẢ routes bên dưới
// Mọi request đến /api/plans đều phải qua kiểm tra token
router.use(protect);

// GET  /api/plans — lấy plans của user hiện tại (DATA OWNERSHIP)
// POST /api/plans — tạo plan mới
router.route("/").get(getPlans).post(createPlan);

// GET    /api/plans/:id — lấy 1 plan (kiểm tra ownership → 403)
// PUT    /api/plans/:id — cập nhật (kiểm tra ownership → 403)
// DELETE /api/plans/:id — xóa + cascade delete exercises
router.route("/:id").get(getPlanById).put(updatePlan).delete(deletePlan);

module.exports = router;
