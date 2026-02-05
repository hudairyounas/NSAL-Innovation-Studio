const mongoose = require("mongoose");

const LectureSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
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
  videoSource: {
    type: String,
    enum: ["upload", "youtube", "drive", "external"],
    default: "youtube",
  },
  videoUrl: {
    type: String,
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  isFree: {
    type: Boolean,
    default: false,
  },
  duration: {
    type: String, // e.g., "15:30"
    default: "",
  },
  resources: [
    {
      title: String,
      url: String,
    },
  ],
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Set isFree to true for first 3 lectures by default if not specified
LectureSchema.pre("save", async function () {
  if (this.order <= 3) {
    this.isFree = true;
  }
});

module.exports = mongoose.model("Lecture", LectureSchema);
