const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const LiveClass = require("../models/LiveClass");
const Student = require("../models/Student");
const Course = require("../models/Course");
const { protect, authorize } = require("../middleware/auth");
const { notify } = require("../utils/notificationService");

/**
 * @route   GET /api/live-classes/course/:courseId
 * @desc    Get all live classes for a course
 * @access  Private
 */
router.get("/course/:courseId", protect, async (req, res) => {
  try {
    let courseId = req.params.courseId;

    // Resolve title to ID if not an ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      const course = await Course.findOne({ title: courseId });
      if (course) {
        courseId = course._id;
      } else {
        return res.json([]); // No course found by this name
      }
    }

    const classes = await LiveClass.find({ course: courseId }).sort({
      startTime: 1,
    });
    res.json(classes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/live-classes
 * @desc    Create a live class (Teacher/Admin)
 * @access  Private
 */
router.post("/", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    const {
      course,
      title,
      description,
      meetingLink,
      meetingPlatform,
      startTime,
      duration,
    } = req.body;

    let courseId = course;

    // Resolve title to ID if not an ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      const courseDoc = await Course.findOne({ title: courseId });
      if (courseDoc) {
        courseId = courseDoc._id;
      } else {
        return res.status(400).json({ msg: "Invalid course title or ID" });
      }
    }

    const newClass = new LiveClass({
      course: courseId,
      title,
      description,
      meetingLink,
      meetingPlatform,
      startTime,
      duration,
      teacher: req.user.referenceId || req.user._id,
    });

    const liveClass = await newClass.save();

    // Notify students enrolled in this course
    const students = await Student.find({
      $or: [
        { course: course }, // Legacy course string
        { "enrolledCourses.courseId": course }, // Structured course ID
      ],
    });

    for (const student of students) {
      await notify({
        studentId: student._id,
        title: "New Live Class Scheduled",
        message: `A new live class "${title}" has been scheduled for ${new Date(startTime).toLocaleString()}. Platform: ${meetingPlatform}.`,
        type: "class",
      });
    }

    res.json(liveClass);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   PUT /api/live-classes/:id/status
 * @desc    Update class status (Live, Completed, etc)
 * @access  Private (Teacher)
 */
router.put(
  "/:id/status",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const { status } = req.body;
      const liveClass = await LiveClass.findByIdAndUpdate(
        req.params.id,
        { $set: { status } },
        { new: true },
      );
      res.json(liveClass);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   PUT /api/live-classes/:id
 * @desc    Update a live class
 * @access  Private (Teacher/Admin)
 */
router.put("/:id", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    const liveClass = await LiveClass.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true },
    );
    if (!liveClass)
      return res.status(404).json({ msg: "Live class not found" });
    res.json(liveClass);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   DELETE /api/live-classes/:id
 * @desc    Delete a live class
 * @access  Private (Teacher/Admin)
 */
router.delete(
  "/:id",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const liveClass = await LiveClass.findById(req.params.id);
      if (!liveClass)
        return res.status(404).json({ msg: "Live class not found" });

      await liveClass.deleteOne();
      res.json({ msg: "Live class removed" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

module.exports = router;
