const Exercise = require("../models/Exercise");
const WorkoutPlan = require("../models/WorkoutPlan");
const MuscleGroup = require("../models/MuscleGroup");

// ─────────────────────────────────────────────
// HELPER: Kiểm tra exercise tồn tại VÀ user là owner
// Ownership được xác định qua workoutPlan.creator
// ─────────────────────────────────────────────
const findExerciseAndVerifyOwner = async (exerciseId, userId, res) => {
  const exercise = await Exercise.findById(exerciseId).populate("workoutPlan");

  if (!exercise) {
    res.status(404).json({
      success: false,
      message: "Exercise not found",
    });
    return null;
  }

  if (!exercise.workoutPlan || !exercise.workoutPlan.creator) {
    res.status(404).json({
      success: false,
      message: "Exercise not found or associated data is missing",
    });
    return null;
  }

  if (exercise.workoutPlan.creator.toString() !== userId.toString()) {
    res.status(403).json({
      success: false,
      message: "Forbidden — you do not own this exercise",
    });
    return null;
  }

  return exercise;
};

// ─────────────────────────────────────────────
// @desc    Tạo exercise mới trong 1 workout plan
// @route   POST /api/exercises
// @access  Private
//
// Business rule: workoutPlan phải thuộc về user đang đăng nhập
// ─────────────────────────────────────────────
const createExercise = async (req, res, next) => {
  try {
    const { name, sets, reps, weight, muscleGroup, workoutPlan } = req.body;

    if (!name || !sets || !reps || !muscleGroup || !workoutPlan) {
      return res.status(400).json({
        success: false,
        message: "name, sets, reps, muscleGroup, workoutPlan are required",
      });
    }

    // Kiểm tra plan tồn tại VÀ thuộc về user hiện tại
    const plan = await WorkoutPlan.findById(workoutPlan);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }
    if (plan.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you can only add exercises to your own plans",
      });
    }

    const exercise = await Exercise.create({
      name,
      sets,
      reps,
      weight: weight || 0,
      muscleGroup,
      workoutPlan,
    });

    // Trả về đã được populate đầy đủ
    const populated = await Exercise.findById(exercise._id)
      .populate("muscleGroup", "name description")
      .populate("workoutPlan", "title goal");

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy danh sách exercises — PAGINATION + SORTING
// @route   GET /api/exercises
// @access  Private
//
// Query parameters:
//   page    — trang số mấy (default: 1)
//   limit   — số item mỗi trang (default: 10, max: 100)
//   sort    — field sort Mongoose-style: "name", "-weight", "-createdAt"
//             (dấu "-" = giảm dần, không dấu = tăng dần)
//
// Ví dụ: GET /api/exercises?page=2&limit=5&sort=-weight
// ─────────────────────────────────────────────
const getExercises = async (req, res, next) => {
  try {
    // ── PAGINATION ──────────────────────────────
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100); // cap tối đa 100
    const skip  = (page - 1) * limit;
    // Trang 1: skip=0 → lấy item 1–10
    // Trang 2: skip=10 → lấy item 11–20

    // ── SORTING với whitelist bảo mật ────────────
    // Whitelist ngăn client sort theo field không tồn tại
    const allowedSortFields = ["name", "sets", "reps", "weight", "createdAt"];
    const sortParam = req.query.sort || "-createdAt"; // mặc định: mới nhất trước

    // Lọc ra field name (bỏ dấu "-" nếu có) để kiểm tra whitelist
    const sortField = sortParam.replace(/^-/, "");
    const safeSortParam = allowedSortFields.includes(sortField)
      ? sortParam
      : "-createdAt"; // fallback về mặc định nếu field không hợp lệ

    // ── PRIVACY: chỉ lấy exercises của user hiện tại ──
    // Tìm tất cả plans của user → lọc exercises theo các plans đó
    const userPlans = await WorkoutPlan.find({ creator: req.user._id }).select("_id");
    const planIds = userPlans.map((p) => p._id);

    const filter = { workoutPlan: { $in: planIds } };

    // Đếm tổng để tính totalPages
    const total = await Exercise.countDocuments(filter);

    // ── QUERY CHÍNH ──────────────────────────────
    const exercises = await Exercise.find(filter)
      .populate("muscleGroup", "name description")
      .populate("workoutPlan", "title goal")
      .sort(safeSortParam) // Mongoose hiểu "-weight" là DESC, "name" là ASC
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      // Metadata pagination giúp client biết trạng thái phân trang
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
      sort: safeSortParam,
      data: exercises,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy 1 exercise theo ID — POPULATE đầy đủ 3 lớp
// @route   GET /api/exercises/:id
// @access  Private — chỉ owner
//
// Trước populate: { muscleGroup: "685a3f...", workoutPlan: "685b4c..." }
// Sau populate:   { muscleGroup: { name, description },
//                   workoutPlan: { title, goal, creator: { name, email } } }
// ─────────────────────────────────────────────
const getExerciseById = async (req, res, next) => {
  try {
    const exercise = await Exercise.findById(req.params.id)
      .populate("muscleGroup", "name description")
      .populate({
        path: "workoutPlan",
        select: "title goal creator",
        populate: {                          // Nested populate: workoutPlan → creator
          path: "creator",
          select: "name email",
        },
      });

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found",
      });
    }

    if (!exercise.workoutPlan || !exercise.workoutPlan.creator) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found or workout plan is missing",
      });
    }

    const ownerId =
      exercise.workoutPlan.creator._id != null
        ? exercise.workoutPlan.creator._id.toString()
        : exercise.workoutPlan.creator.toString();

    if (ownerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden — you do not own this exercise",
      });
    }

    res.status(200).json({
      success: true,
      data: exercise,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Cập nhật exercise
// @route   PUT /api/exercises/:id
// @access  Private — chỉ owner (via workoutPlan.creator)
// ─────────────────────────────────────────────
const updateExercise = async (req, res, next) => {
  try {
    const exercise = await findExerciseAndVerifyOwner(
      req.params.id,
      req.user._id,
      res
    );
    if (!exercise) return; // response đã được gửi bởi helper

    const { name, sets, reps, weight, muscleGroup, workoutPlan } = req.body;

    const hasField =
      name !== undefined ||
      sets !== undefined ||
      reps !== undefined ||
      weight !== undefined ||
      muscleGroup !== undefined ||
      workoutPlan !== undefined;

    if (!hasField) {
      return res.status(400).json({
        success: false,
        message:
          "No valid fields to update (allowed: name, sets, reps, weight, muscleGroup, workoutPlan)",
      });
    }

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "name must be a non-empty string",
        });
      }
      updates.name = name.trim();
    }

    if (sets !== undefined) {
      const n = Number(sets);
      if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) {
        return res.status(400).json({
          success: false,
          message: "sets must be a positive integer",
        });
      }
      updates.sets = n;
    }

    if (reps !== undefined) {
      const n = Number(reps);
      if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) {
        return res.status(400).json({
          success: false,
          message: "reps must be a positive integer",
        });
      }
      updates.reps = n;
    }

    if (weight !== undefined) {
      const w = Number(weight);
      if (!Number.isFinite(w) || w < 0) {
        return res.status(400).json({
          success: false,
          message: "weight must be a non-negative number",
        });
      }
      updates.weight = w;
    }

    if (muscleGroup !== undefined) {
      const mg = await MuscleGroup.findById(muscleGroup);
      if (!mg) {
        return res.status(400).json({
          success: false,
          message: "Muscle group not found",
        });
      }
      updates.muscleGroup = muscleGroup;
    }

    if (workoutPlan !== undefined) {
      const plan = await WorkoutPlan.findById(workoutPlan);
      if (!plan) {
        return res.status(404).json({
          success: false,
          message: "Workout plan not found",
        });
      }
      if (plan.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden — you can only assign exercises to your own workout plans",
        });
      }
      updates.workoutPlan = workoutPlan;
    }

    const updated = await Exercise.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate("muscleGroup", "name description")
      .populate("workoutPlan", "title goal");

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Xóa exercise
// @route   DELETE /api/exercises/:id
// @access  Private — chỉ owner
// ─────────────────────────────────────────────
const deleteExercise = async (req, res, next) => {
  try {
    const exercise = await findExerciseAndVerifyOwner(
      req.params.id,
      req.user._id,
      res
    );
    if (!exercise) return;

    await Exercise.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Exercise deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExercise,
  getExercises,
  getExerciseById,
  updateExercise,
  deleteExercise,
};
