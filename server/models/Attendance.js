const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["Present", "Absent", "Late", "Leave"],
    default: "Absent",
    required: true,
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Admin or Teacher
    default: null,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },

  // New fields for future features
  notes: { type: String, default: "" },
  lateMinutes: { type: Number, default: 0 },

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Prevent duplicate attendance for same student, course, and date
AttendanceSchema.index(
  { studentId: 1, courseId: 1, date: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", AttendanceSchema);
