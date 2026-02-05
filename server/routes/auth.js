const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const LoginLog = require("../models/LoginLog");
const { protect, authorize } = require("../middleware/auth");

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post("/login", async (req, res) => {
  const { username, email, password } = req.body;
  const loginIdentifier = email || username;

  try {
    // Find user by email or username
    let user = await User.findOne({
      $or: [{ email: loginIdentifier }, { username: loginIdentifier }],
    });

    let role = "user"; // Default role
    let isStudent = false;

    // If no user found in User collection, check Student collection
    if (!user) {
      const student = await Student.findOne({ email: loginIdentifier });
      if (student) {
        user = student;
        role = "student";
        isStudent = true;
      }
    }

    if (!user) {
      // Log failure
      await LoginLog.create({
        username: loginIdentifier,
        status: "Failure",
        failureReason: "User not found",
        ip: req.ip,
        userAgent: req.get("user-agent"),
      });
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    if (!isStudent && user.status !== "active") {
      return res
        .status(401)
        .json({ msg: "Account is inactive. Please contact admin." });
    }

    // For students, check status
    if (isStudent && user.status !== "Approved") {
      // Optional: decide if you want to block login for non-approved students
      // For now allowing login but maybe UI restricts features
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      // Log failure
      await LoginLog.create({
        userId: user._id,
        username: loginIdentifier,
        role: isStudent ? "student" : user.role,
        status: "Failure",
        failureReason: "Incorrect password",
        ip: req.ip,
        userAgent: req.get("user-agent"),
      });
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    // Update last login (User model has lastLogin, Student model doesn't have it by default but good to check)
    if (!isStudent) {
      user.lastLogin = Date.now();
      await user.save();
    }

    // Log success
    await LoginLog.create({
      userId: user._id,
      username: isStudent ? user.email : user.username,
      role: isStudent ? "student" : user.role,
      status: "Success",
      ip: req.ip,
      userAgent: req.get("user-agent"),
    });

    // Create token
    const payload = {
      user: {
        id: user.id,
        role: isStudent ? "student" : user.role,
        refModel: isStudent ? "Student" : user.refModel || "User",
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
      (err, token) => {
        if (err) throw err;

        // Prepare response object
        const responseUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: isStudent ? "student" : user.role,
        };

        if (isStudent) {
          responseUser.username = user.email.split("@")[0];
          responseUser.studentId = user.id;
        } else {
          responseUser.username = user.username;
          responseUser.referenceId = user.referenceId;
        }

        res.json({
          token,
          user: responseUser,
        });
      },
    );
  } catch (err) {
    console.error("Auth Login Error:", err.message);
    res.status(500).send("Server error");
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/me", protect, async (req, res) => {
  try {
    // req.user is already populated by protect middleware
    // It contains the full user/parent/student/teacher record
    res.json(req.user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

/**
 * @route   GET /api/auth/stats
 * @desc    Get admin dashboard stats
 * @access  Private/Admin
 */
router.get("/stats", protect, authorize("admin"), async (req, res) => {
  try {
    const [totalUsers, studentCount, teacherCount, parentCount, recentLogs] =
      await Promise.all([
        User.countDocuments(),
        Student.countDocuments(),
        Teacher.countDocuments(),
        Parent.countDocuments(),
        LoginLog.find().sort({ loginTime: -1 }).limit(10),
      ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        students: studentCount,
        teachers: teacherCount,
        parents: parentCount,
      },
      recentLogs,
    });
  } catch (err) {
    console.error("Stats Error:", err.message);
    res.status(500).send("Server error");
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Log logout activity
 * @access  Private
 */
router.post("/logout", protect, async (req, res) => {
  try {
    await LoginLog.create({
      userId: req.user._id,
      username: req.user.username,
      role: req.user.role,
      status: "Success",
      failureReason: "User Logout", // Using failureReason slot to mark as logout if needed, or I'll just rely on the fact it's a success logout
      ip: req.ip,
      userAgent: req.get("user-agent"),
    });
    res.json({ success: true, msg: "Logged out successfully" });
  } catch (err) {
    console.error("Logout Log Error:", err.message);
    res.status(500).send("Server error");
  }
});

module.exports = router;
