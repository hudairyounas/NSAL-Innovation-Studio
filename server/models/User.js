const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "teacher", "student", "parent"],
    default: "admin",
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "refModel",
  },
  refModel: {
    type: String,
    enum: ["Student", "Teacher", "Parent"],
  },
  lastLogin: {
    type: Date,
  },

  // Schema versioning
  schemaVersion: { type: Number, default: 2 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  // Check if it's already a bcrypt hash (starts with $2a$ or $2b$)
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

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
