const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  fatherName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  gender: { type: String, required: true },
  dob: { type: Date, required: true },
  phone: { type: String, required: true },
  secondaryPhone: { type: String, default: "" },
  cnic: { type: String, required: true, unique: true },
  qualification: { type: String, required: true },
  lastInstitute: { type: String, required: true },
  course: { type: String, required: true },
  permanentAddress: { type: String, required: true },
  currentAddress: { type: String, required: true },
  message: { type: String, default: "" },
  password: { type: String, required: true },
  admissionDate: { type: Date, default: Date.now },
  status: { type: String, default: "Pending" }, // Pending, Approved, Rejected
  image: { type: String, default: "" }, // Profile picture URL
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: String, default: "" },
  resetPasswordCode: { type: String, default: "" },
  resetPasswordExpires: { type: Date },

  rollNumber: { type: String, unique: true, sparse: true }, // NSAL-26-0001
  batch: { type: String, default: "" }, // e.g., "Winter 2026"

  // Documents sub-object for online admission verification
  documents: {
    cnicFront: { type: String, default: "" },
    cnicBack: { type: String, default: "" },
    educationalCertificate: { type: String, default: "" },
    formB: { type: String, default: "" }, // For minors
  },

  // Structured course relationships
  enrolledCourses: [
    {
      courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
      courseTitle: { type: String }, // Redundant but helpful for legacy compatibility
      status: {
        type: String,
        enum: ["Enrolled", "Completed", "Withdrawn", "Dropped"],
        default: "Enrolled",
      },
      enrollmentDate: { type: Date, default: Date.now },
    },
  ],

  // New fields for future features (backward compatible)
  enrollmentStatus: { type: String, default: "Active" }, // Active, Graduated, Suspended, Withdrawn
  graduationDate: { type: Date },
  notes: { type: [String], default: [] }, // Admin notes

  // Parent/Guardian Control Fields
  isMinor: { type: Boolean, default: false },
  guardianId: { type: mongoose.Schema.Types.ObjectId, ref: "Parent" },
  parentalConsentGiven: { type: Boolean, default: false },
  parentalConsentDate: { type: Date },
  canLoginIndependently: { type: Boolean, default: true },

  // Schema versioning for backward compatibility
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },

  // Fee & Payer Selection Extension
  feePayer: { type: String, enum: ["student", "guardian"], default: "student" },
  isFirstLogin: { type: Boolean, default: true },

  // Notification Preference
  notificationPreference: {
    type: String,
    enum: ["Student only", "Parent only", "Both Student & Parent"],
    default: "Both Student & Parent",
  },
});

StudentSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

StudentSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Student", StudentSchema);
