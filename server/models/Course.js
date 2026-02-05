const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: "" }, // Thumbnail URL
  duration: { type: String, required: true },
  fee: { type: Number, required: true },
  level: {
    type: String,
    enum: ["Beginner", "Intermediate", "Advanced"],
    default: "Beginner",
  },
  batchType: {
    type: String,
    enum: ["Weekday", "Weekend", "Both"],
    default: "Weekday",
  },
  prerequisites: { type: [String], default: [] },
  outcomes: { type: [String], default: [] },
  structure: {
    type: [
      {
        title: { type: String, required: true },
        topics: [
          {
            title: { type: String, required: true },
            subtopics: [String],
          },
        ],
      },
    ],
    default: [],
  },
  assessmentRules: { type: String, default: "" },
  certificateEligibility: { type: String, default: "" },
  status: { type: String, enum: ["Draft", "Published"], default: "Draft" },
  visibility: { type: Boolean, default: true },

  // New fields for future features
  maxStudents: { type: Number, default: null }, // null = unlimited
  currentEnrollment: { type: Number, default: 0 },
  instructor: { type: String, default: "" },

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Course", CourseSchema);
