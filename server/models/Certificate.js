const mongoose = require("mongoose");

const CertificateSchema = new mongoose.Schema({
  certificateId: {
    type: String,
    required: true,
    unique: true,
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  studentName: {
    type: String,
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  courseTitle: {
    type: String,
    required: true,
  },
  issueDate: {
    type: Date,
    default: Date.now,
  },
  expiryDate: {
    type: Date,
    default: null,
  },
  status: {
    type: String,
    enum: ["Issued", "Revoked"],
    default: "Issued",
  },
  hash: {
    type: String,
    required: true,
  },
  qrCodeUrl: {
    type: String,
    default: "",
  },
  pdfUrl: {
    type: String,
    default: "",
  },

  // New fields for future features
  grade: { type: String, default: "" },
  verifiedBy: { type: String, default: "System" },
  verificationDate: { type: Date, default: Date.now },

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Certificate", CertificateSchema);
