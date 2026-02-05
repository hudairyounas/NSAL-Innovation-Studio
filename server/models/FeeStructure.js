const mongoose = require("mongoose");

const FeeStructureSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  batch: {
    type: String,
    required: true,
  },
  feeType: {
    type: String,
    enum: ["Monthly", "Quarterly", "Yearly", "One-time"],
    default: "Monthly",
  },
  amount: {
    type: Number,
    required: true,
  },
  lateFee: {
    type: Number,
    default: 0,
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

FeeStructureSchema.pre("save", function () {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model("FeeStructure", FeeStructureSchema);
