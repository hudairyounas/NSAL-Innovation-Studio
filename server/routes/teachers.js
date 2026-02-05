const express = require("express");
const router = express.Router();
const Teacher = require("../models/Teacher");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");

/**
 * @route   POST /api/teachers
 * @desc    Create a teacher and associated user account
 * @access  Private/Admin
 */
router.post("/", protect, authorize("admin"), async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    specialization,
    qualification,
    address,
  } = req.body;

  try {
    // Check if teacher/user already exists
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ msg: "User with this email already exists" });
    }

    // Create Teacher Profile
    const teacher = new Teacher({
      name,
      email,
      phone,
      specialization,
      qualification,
      address,
    });

    await teacher.save();

    // Create User Account
    const user = new User({
      name,
      email,
      username: email.split("@")[0],
      password,
      role: "teacher",
      referenceId: teacher._id,
      refModel: "Teacher",
      status: "active",
    });

    await user.save();

    res.status(201).json({
      success: true,
      teacher,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Create Teacher Error:", err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   GET /api/teachers
 * @desc    Get all teachers
 * @access  Private/Admin
 */
router.get("/", protect, authorize("admin"), async (req, res) => {
  try {
    const teachers = await Teacher.find().sort({ createdAt: -1 });
    res.json(teachers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   PUT /api/teachers/:id
 * @desc    Update teacher profile
 * @access  Private/Admin
 */
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    let teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ msg: "Teacher not found" });

    teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    // Also update User name if changed
    if (req.body.name) {
      await User.findOneAndUpdate(
        { referenceId: teacher._id, refModel: "Teacher" },
        { name: req.body.name }
      );
    }

    res.json(teacher);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   DELETE /api/teachers/:id
 * @desc    Delete teacher and user account
 * @access  Private/Admin
 */
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ msg: "Teacher not found" });

    // Delete User first
    await User.findOneAndDelete({
      referenceId: teacher._id,
      refModel: "Teacher",
    });

    // Delete Teacher
    await Teacher.findByIdAndDelete(req.params.id);

    res.json({ msg: "Teacher and associated user account removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
