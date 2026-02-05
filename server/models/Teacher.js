const mongoose = require("mongoose");

const TeacherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  cnic: { type: String, unique: true },
  specialization: { type: String },
  qualification: { type: String },
  address: { type: String },
  status: { type: String, default: "Active" }, // Active, Inactive
  image: { type: String },

  // Schema versioning
  schemaVersion: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Teacher", TeacherSchema);
