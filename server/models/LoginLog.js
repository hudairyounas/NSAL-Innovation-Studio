const mongoose = require("mongoose");

const LoginLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  username: String,
  role: String,
  loginTime: {
    type: Date,
    default: Date.now,
  },
  ip: String,
  userAgent: String,
  status: {
    type: String,
    enum: ["Success", "Failure"],
    default: "Success",
  },
  failureReason: String,
});

module.exports = mongoose.model("LoginLog", LoginLogSchema);
