const WorkoutPlan = require("../models/WorkoutPlan");
const Exercise = require("../models/Exercise");

// ─────────────────────────────────────────────
// @desc    Tạo workout plan mới
// @route   POST /api/plans
// @access  Private (cần đăng nhập)
// ─────────────────────────────────────────────
const createPlan = async (req, res, next) => {
  try {
    const { title, goal } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    // req.user được gắn bởi protect middleware
    // → tự động lưu id người đang đăng nhập làm creator
    const plan = await WorkoutPlan.create({
      title,
      goal,
      creator: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy TẤT CẢ plans — CHỈ của user đang đăng nhập
// @route   GET /api/plans
// @access  Private
//
// DATA OWNERSHIP: filter theo creator = id của user hiện tại
// User A KHÔNG THỂ thấy plans của User B
// ─────────────────────────────────────────────
const getPlans = async (req, res, next) => {
  try {
    const plans = await WorkoutPlan.find({ creator: req.user._id })
      .populate("creator", "name email") // thay ObjectId bằng thông tin user
      .sort({ createdAt: -1 });          // mới nhất lên đầu

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy 1 plan theo ID
// @route   GET /api/plans/:id
// @access  Private — chỉ owner (403 nếu không phải)
// ─────────────────────────────────────────────
const getPlanById = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    // DATA OWNERSHIP: so sánh creator của plan với user đang đăng nhập
    if (plan.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you do not own this workout plan",
      });
    }

    await plan.populate("creator", "name email");

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Cập nhật plan
// @route   PUT /api/plans/:id
// @access  Private — chỉ owner (403 nếu không phải)
//
// SECURITY: Chỉ cho phép sửa title và goal
// Không cho phép client ghi đè creator qua req.body
// ─────────────────────────────────────────────
const updatePlan = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (plan.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you can only update your own workout plans",
      });
    }

    // Whitelist fields — ngăn client ghi đè creator
    const { title, goal } = req.body;
    if (title !== undefined) plan.title = title;
    if (goal !== undefined) plan.goal = goal;

    const updatedPlan = await plan.save();

    res.status(200).json({
      success: true,
      data: updatedPlan,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Xóa plan
// @route   DELETE /api/plans/:id
// @access  Private — chỉ owner (403 nếu không phải)
//
// CASCADE DELETE: xóa plan → tự động xóa hết exercises trong plan đó
// Tránh "orphan data" — exercises lơ lửng không có plan
// ─────────────────────────────────────────────
const deletePlan = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (plan.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you can only delete your own workout plans",
      });
    }

    // Cascade delete: xóa tất cả exercises thuộc plan này trước
    await Exercise.deleteMany({ workoutPlan: plan._id });

    // Sau đó mới xóa plan
    await plan.deleteOne();

    res.status(200).json({
      success: true,
      message: "Workout plan and all its exercises deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPlan, getPlans, getPlanById, updatePlan, deletePlan };
