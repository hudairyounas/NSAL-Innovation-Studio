const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const Course = require("../models/Course");
const mongoose = require("mongoose");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

/**
 * @route   GET /api/assignments/course/:courseId
 * @desc    Get all assignments for a course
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

    const assignments = await Assignment.find({
      course: courseId,
    }).sort({ dueDate: 1 });
    res.json(assignments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/assignments
 * @desc    Create an assignment (Teacher/Admin)
 * @access  Private
 */
router.post("/", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    let {
      course,
      title,
      description,
      dueDate,
      totalPoints,
      allowedFormats,
      fileUrl,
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

    const newAssignment = new Assignment({
      course: courseId,
      title,
      description,
      dueDate,
      totalPoints,
      allowedFormats,
      fileUrl,
      teacher: req.user.referenceId || req.user._id,
    });

    const assignment = await newAssignment.save();
    res.json(assignment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/assignments/:id/submit
 * @desc    Submit an assignment
 * @access  Private (Student)
 */
router.post("/:id/submit", protect, authorize("student"), async (req, res) => {
  try {
    const { fileUrl, fileName } = req.body;

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ msg: "Assignment not found" });

    // Check if late
    const status = new Date() > assignment.dueDate ? "Late" : "Submitted";

    const submission = new Submission({
      assignment: req.params.id,
      student: req.user.studentId || req.user.referenceId || req.user._id,
      fileUrl,
      fileName,
      status,
    });

    await submission.save();

    // Notify Teacher
    if (assignment.teacher) {
      // Fetch teacher email - for now we use a generic placeholder or fetch if needed
      // Actually, we can fetch the teacher model
      const Teacher = require("../models/Teacher");
      const teacher = await Teacher.findById(assignment.teacher);
      if (teacher && teacher.email) {
        await notifyUser({
          userId: teacher._id,
          role: "Teacher",
          email: teacher.email,
          name: teacher.name,
          title: "New Assignment Submission",
          message: `A student has submitted the assignment "${assignment.title}".`,
          type: "class",
        });
      }
    }

    res.json(submission);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   GET /api/assignments/:id/submissions
 * @desc    Get all submissions for an assignment
 * @access  Private (Teacher)
 */
router.get(
  "/:id/submissions",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const submissions = await Submission.find({
        assignment: req.params.id,
      }).populate("student", "name rollNumber");
      res.json(submissions);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   PUT /api/submissions/:id/grade
 * @desc    Grade a submission
 * @access  Private (Teacher)
 */
router.put(
  "/grading/:id",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const { grade, feedback } = req.body;
      const submission = await Submission.findByIdAndUpdate(
        req.params.id,
        { $set: { grade, feedback, status: "Graded" } },
        { new: true },
      );

      if (submission) {
        await notify({
          studentId: submission.student,
          title: "Assignment Graded",
          message: `Your assignment submission has been graded. Score: ${grade}. Feedback: ${feedback}`,
          type: "class",
        });
      }

      res.json(submission);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

module.exports = router;
