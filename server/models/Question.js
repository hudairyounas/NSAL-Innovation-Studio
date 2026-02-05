const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  lecture: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Lecture",
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "userModel",
    required: true,
  },
  userModel: {
    type: String,
    required: true,
    enum: ["Student", "Teacher", "Admin"],
  },
  content: {
    type: String,
    required: true,
  },
  parentQuestion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    default: null, // For nested replies
  },
  timestamp: {
    type: Number, // Video timestamp in seconds (optional)
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Question", QuestionSchema);
