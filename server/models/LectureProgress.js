const mongoose = require("mongoose");

const LectureProgressSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  lecture: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Lecture",
    required: true,
  },
  status: {
    type: String,
    enum: ["Not Started", "In Progress", "Completed"],
    default: "Completed", // Often lectures are marked completed once watched
  },
  watchTime: {
    type: Number, // In seconds
    default: 0,
  },
  lastWatched: {
    type: Date,
    default: Date.now,
  },
});

// Ensure unique progress tracking for student per lecture
LectureProgressSchema.index({ student: 1, lecture: 1 }, { unique: true });

module.exports = mongoose.model("LectureProgress", LectureProgressSchema);
