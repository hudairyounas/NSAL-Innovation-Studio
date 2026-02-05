const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ParentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  phone: { type: String, required: true },
  cnic: { type: String, unique: true },
  address: { type: String },
  password: { type: String, required: true },
  relationship: {
    type: String,
    enum: ["Father", "Mother", "Guardian", "Other"],
    default: "Father",
  },
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: String },
  students: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
    },
  ],

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Hash password before saving
ParentSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  // Check if it's already a bcrypt hash
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err;
  }
});

// Method to compare passwords
ParentSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("Parent", ParentSchema);
