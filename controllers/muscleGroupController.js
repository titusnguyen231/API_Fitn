const MuscleGroup = require("../models/MuscleGroup");

// ─────────────────────────────────────────────
// @desc    Tạo nhóm cơ mới
// @route   POST /api/musclegroups
// @access  Private
// ─────────────────────────────────────────────
const createMuscleGroup = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Muscle group name is required",
      });
    }

    const muscleGroup = await MuscleGroup.create({ name, description });

    res.status(201).json({
      success: true,
      data: muscleGroup,
    });
  } catch (error) {
    // Lỗi duplicate key (name bị trùng vì có unique:true)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Muscle group name already exists",
      });
    }
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy toàn bộ nhóm cơ
// @route   GET /api/musclegroups
// @access  Public
// ─────────────────────────────────────────────
const getMuscleGroups = async (req, res, next) => {
  try {
    const muscleGroups = await MuscleGroup.find({}).sort({ name: 1 }); // A→Z

    res.status(200).json({
      success: true,
      count: muscleGroups.length,
      data: muscleGroups,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Lấy 1 nhóm cơ theo ID
// @route   GET /api/musclegroups/:id
// @access  Public
// ─────────────────────────────────────────────
const getMuscleGroupById = async (req, res, next) => {
  try {
    const muscleGroup = await MuscleGroup.findById(req.params.id);

    if (!muscleGroup) {
      return res.status(404).json({
        success: false,
        message: "Muscle group not found",
      });
    }

    res.status(200).json({
      success: true,
      data: muscleGroup,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Cập nhật nhóm cơ
// @route   PUT /api/musclegroups/:id
// @access  Private
// ─────────────────────────────────────────────
const updateMuscleGroup = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update (allowed: name, description)",
      });
    }

    const muscleGroup = await MuscleGroup.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,           // trả về document sau khi cập nhật
        runValidators: true, // chạy lại validation từ schema
      }
    );

    if (!muscleGroup) {
      return res.status(404).json({
        success: false,
        message: "Muscle group not found",
      });
    }

    res.status(200).json({
      success: true,
      data: muscleGroup,
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────
// @desc    Xóa nhóm cơ
// @route   DELETE /api/musclegroups/:id
// @access  Private
// ─────────────────────────────────────────────
const deleteMuscleGroup = async (req, res, next) => {
  try {
    const muscleGroup = await MuscleGroup.findByIdAndDelete(req.params.id);

    if (!muscleGroup) {
      return res.status(404).json({
        success: false,
        message: "Muscle group not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Muscle group deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMuscleGroup,
  getMuscleGroups,
  getMuscleGroupById,
  updateMuscleGroup,
  deleteMuscleGroup,
};
