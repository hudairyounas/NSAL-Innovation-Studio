const express = require("express");
const router = express.Router();
const Lecture = require("../models/Lecture");
const FeeRecord = require("../models/FeeRecord");
const LectureProgress = require("../models/LectureProgress");
const Course = require("../models/Course");
const mongoose = require("mongoose");
const { protect, authorize } = require("../middleware/auth");

/**
 * @route   GET /api/lectures/course/:courseId
 * @desc    Get all lectures for a course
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
        return res.json({ lectures: [], accessStatus: "Limited Access" });
      }
    }

    const lectures = await Lecture.find({ course: courseId }).sort({
      order: 1,
    });

    // For students, we might want to check payment status if they've watched first 3
    let status = "Full Access";
    if (req.user.role === "student") {
      const feeRecord = await FeeRecord.findOne({
        student: req.user.studentId || req.user.referenceId || req.user._id,
        course: courseId,
      });

      if (
        !feeRecord ||
        (feeRecord.status !== "Paid" && feeRecord.status !== "Approved")
      ) {
        status = "Limited Access";
      }
    }

    res.json({ lectures, accessStatus: status });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   GET /api/lectures/:id
 * @desc    Get single lecture details
 * @access  Private
 */
router.get("/:id", protect, async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id).populate("course");
    if (!lecture) return res.status(404).json({ msg: "Lecture not found" });

    // Access control: order > 3 check for students
    if (req.user.role === "student" && lecture.order > 3) {
      const feeRecord = await FeeRecord.findOne({
        student: req.user.studentId || req.user.referenceId || req.user._id,
        course: lecture.course._id,
      });

      if (
        !feeRecord ||
        (feeRecord.status !== "Paid" && feeRecord.status !== "Approved")
      ) {
        return res.status(403).json({
          msg: "Access denied. Please clear your fees for full access to the course content.",
          locked: true,
        });
      }
    }

    res.json(lecture);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/lectures
 * @desc    Add a new lecture
 * @access  Private (Teacher/Admin)
 */
router.post("/", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    const {
      course,
      title,
      description,
      videoSource,
      videoUrl,
      order,
      duration,
    } = req.body;

    const newLecture = new Lecture({
      course,
      title,
      description,
      videoSource,
      videoUrl,
      order,
      duration,
      teacher: req.user.referenceId || req.user._id,
    });

    const lecture = await newLecture.save();
    res.json(lecture);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/lectures/:id/complete
 * @desc    Mark lecture as completed
 * @access  Private (Student)
 */
router.post(
  "/:id/complete",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const lecture = await Lecture.findById(req.params.id);
      if (!lecture) return res.status(404).json({ msg: "Lecture not found" });

      const progress = await LectureProgress.findOneAndUpdate(
        {
          student: req.user.studentId || req.user.referenceId || req.user._id,
          lecture: req.params.id,
        },
        {
          $set: {
            status: "Completed",
            course: lecture.course,
            lastWatched: new Date(),
          },
        },
        { upsert: true, new: true },
      );

      res.json(progress);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   GET /api/lectures/course/:courseId/progress
 * @desc    Get student progress for a course
 * @access  Private (Student/Parent/Admin)
 */
router.get("/course/:courseId/progress", protect, async (req, res) => {
  try {
    let courseId = req.params.courseId;

    // Resolve title to ID if not an ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      const course = await Course.findOne({ title: courseId });
      if (course) {
        courseId = course._id;
      } else {
        return res.json({
          totalLectures: 0,
          completedLectures: 0,
          percentage: 0,
        });
      }
    }

    const studentId =
      req.query.studentId ||
      req.user.studentId ||
      req.user.referenceId ||
      req.user._id;

    // Count total lectures in course
    const totalLectures = await Lecture.countDocuments({
      course: courseId,
    });

    // Count completed lectures for this student
    const completedLectures = await LectureProgress.countDocuments({
      student: studentId,
      course: courseId,
      status: "Completed",
    });

    const percentage =
      totalLectures > 0 ? (completedLectures / totalLectures) * 100 : 0;

    res.json({
      totalLectures,
      completedLectures,
      percentage: Math.round(percentage),
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   PUT /api/online-lectures/:id
 * @desc    Update a lecture
 * @access  Private (Teacher/Admin)
 */
router.put("/:id", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    const lecture = await Lecture.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true },
    );
    if (!lecture) return res.status(404).json({ msg: "Lecture not found" });
    res.json(lecture);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   DELETE /api/online-lectures/:id
 * @desc    Delete a lecture
 * @access  Private (Teacher/Admin)
 */
router.delete(
  "/:id",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const lecture = await Lecture.findById(req.params.id);
      if (!lecture) return res.status(404).json({ msg: "Lecture not found" });

      await lecture.deleteOne();
      res.json({ msg: "Lecture removed" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

module.exports = router;
