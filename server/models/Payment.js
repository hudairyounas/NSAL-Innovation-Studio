const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  feeRecordId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FeeRecord",
    required: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMode: {
    type: String,
    enum: [
      "Cash",
      "Bank Transfer",
      "EasyPaisa",
      "JazzCash",
      "Manual",
      "Online",
    ],
    default: "Manual",
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  proofUrl: {
    type: String, // Cloudinary URL for the screenshot
  },
  notes: {
    type: String,
    trim: true,
  },
  rejectionReason: {
    type: String,
    trim: true,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  transactionId: {
    type: String,
    trim: true,
  },
  receiptUrl: {
    type: String,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "creatorModel",
    required: true,
  },
  creatorModel: {
    type: String,
    enum: ["User", "Student", "Parent"],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Payment", PaymentSchema);
