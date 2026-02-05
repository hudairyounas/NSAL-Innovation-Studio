const mongoose = require("mongoose");

const FeeRecordSchema = new mongoose.Schema({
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
  feeStructureId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "FeeStructure",
  },
  feePeriod: {
    type: String, // e.g., "January 2026"
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  discount: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ["Paid", "Partially Paid", "Pending", "Overdue"],
    default: "Pending",
  },
  installments: {
    type: [
      {
        dueDate: {
          type: Date,
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        status: {
          type: String,
          enum: ["Pending", "Paid", "Overdue"],
          default: "Pending",
        },
        paidDate: {
          type: Date,
        },
      },
    ],
    default: [],
  },
  transactions: {
    type: [
      {
        amount: {
          type: Number,
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        type: {
          type: String,
          enum: ["Cash", "Bank Transfer", "Online"],
          required: true,
        },
        transactionId: {
          type: String,
          default: "",
        },
        receiptUrl: {
          type: String, // Cloudinary URL
          default: "",
        },
        remarks: { type: String, default: "" },
      },
    ],
    default: [],
  },

  // New fields for future features
  lateFee: { type: Number, default: 0 },
  waiverApplied: { type: Boolean, default: false },
  waiverReason: { type: String, default: "" },

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },

  // Fee & Payer Selection Extension
  payerType: {
    type: String,
    enum: ["student", "guardian"],
    default: "student",
  },
  payerId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "payerTypeModel",
  },
  payerTypeModel: {
    type: String,
    enum: ["Student", "Parent"],
    default: "Student",
  },
  notificationRecipientEmail: {
    type: String,
  },
});

module.exports = mongoose.model("FeeRecord", FeeRecordSchema);
