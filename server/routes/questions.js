const express = require("express");
const router = express.Router();
const Question = require("../models/Question");
const { protect } = require("../middleware/auth");

/**
 * @route   GET /api/questions/lecture/:lectureId
 * @desc    Get all questions for a lecture (including replies)
 * @access  Private
 */
router.get("/lecture/:lectureId", protect, async (req, res) => {
  try {
    const questions = await Question.find({
      lecture: req.params.lectureId,
      parentQuestion: null,
    })
      .populate("user", "name role image")
      .sort({ createdAt: -1 });

    // Fetch replies for each question
    const questionsWithReplies = await Promise.all(
      questions.map(async (q) => {
        const replies = await Question.find({ parentQuestion: q._id })
          .populate("user", "name role image")
          .sort({ createdAt: 1 });
        return { ...q._doc, replies };
      }),
    );

    res.json(questionsWithReplies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   POST /api/questions
 * @desc    Post a new question or reply
 * @access  Private
 */
router.post("/", protect, async (req, res) => {
  try {
    const { lecture, content, parentQuestion, timestamp } = req.body;

    const newQuestion = new Question({
      lecture,
      content,
      parentQuestion: parentQuestion || null,
      timestamp: timestamp || null,
      user: req.user.studentId || req.user.referenceId || req.user._id,
      userModel: req.user.role.charAt(0).toUpperCase() + req.user.role.slice(1), // Student, Teacher, Admin
    });

    const question = await newQuestion.save();
    const populated = await Question.findById(question._id).populate(
      "user",
      "name role image",
    );

    // Notify original poster if this is a reply
    if (parentQuestion) {
      const parent = await Question.findById(parentQuestion);
      if (parent && parent.user.toString() !== req.user._id.toString()) {
        const Student = require("../models/Student");
        const Teacher = require("../models/Teacher");

        // Find user by role
        let targetUser;
        if (parent.userModel === "Student")
          targetUser = await Student.findById(parent.user);
        else if (parent.userModel === "Teacher")
          targetUser = await Teacher.findById(parent.user);

        if (targetUser && targetUser.email) {
          if (parent.userModel === "Student") {
            const { notify } = require("../utils/notificationService");
            await notify({
              studentId: targetUser._id,
              title: "New Reply to Your Question",
              message: `Someone replied to your question on the lecture.`,
              type: "class",
            });
          } else {
            const { notifyUser } = require("../utils/notificationService");
            await notifyUser({
              userId: targetUser._id,
              role: "Teacher",
              email: targetUser.email,
              name: targetUser.name,
              title: "New Reply to Your Question",
              message: `Someone replied to your question.`,
              type: "class",
            });
          }
        }
      }
    }

    res.json(populated);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
