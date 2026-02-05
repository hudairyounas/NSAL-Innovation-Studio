const mongoose = require("mongoose");

const LiveClassSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
  meetingLink: {
    type: String,
    required: true,
  },
  meetingPlatform: {
    type: String,
    enum: ["Google Meet", "Zoom", "MS Teams", "Other"],
    default: "Google Meet",
  },
  startTime: {
    type: Date,
    required: true,
  },
  duration: {
    type: Number, // In minutes
    required: true,
  },
  status: {
    type: String,
    enum: ["Scheduled", "Live", "Completed", "Cancelled"],
    default: "Scheduled",
  },
  enrolledStudentsOnly: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("LiveClass", LiveClassSchema);
