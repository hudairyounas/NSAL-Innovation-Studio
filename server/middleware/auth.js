const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

/**
 * Protect routes - ensures user is logged in
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(" ")[1];
  } else if (req.header("x-auth-token")) {
    // Fallback to x-auth-token for backward compatibility
    token = req.header("x-auth-token");
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({ msg: "Not authorized to access this route" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Determine which model to use based on refModel in token
    let userRecord;
    const refModel = decoded.user.refModel || "User";

    // ALWAYS check the User collection first to verify the login account exists
    userRecord = await User.findById(decoded.user.id).select("-password");

    // If an associated reference record is needed (Student/Teacher/Parent details)
    // they can be accessed via populate or by fetching if needed.
    // But for basic auth, the User record is the source of truth for "active" status.

    // However, if the token was specifically for a Student/Parent without a User record
    // (legacy or direct login), fallback to their specific collection.
    if (!userRecord) {
      switch (refModel) {
        case "Parent":
          userRecord = await Parent.findById(decoded.user.id).select(
            "-password",
          );
          break;
        case "Student":
          userRecord = await Student.findById(decoded.user.id).select(
            "-password",
          );
          break;
        case "Teacher":
          userRecord = await Teacher.findById(decoded.user.id).select(
            "-password",
          );
          break;
      }
    }

    if (!userRecord) {
      return res.status(401).json({ msg: "User no longer exists" });
    }

    // Check status if available (some models might not have status field)
    if (userRecord.status) {
      // Student status check removed to allow them to see "Pending"/"Rejected" on dashboard
      // if (refModel === "Student" && userRecord.status !== "Approved") {
      //   return res.status(401).json({ msg: "Student account is not approved" });
      // }

      if (refModel !== "Student" && userRecord.status !== "active") {
        return res.status(401).json({ msg: "Account is inactive" });
      }
    }

    // Convert Mongoose document to plain object and add role
    const userObj = userRecord.toObject ? userRecord.toObject() : userRecord;
    userObj.role = decoded.user.role;

    req.user = userObj;
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    return res.status(401).json({ msg: "Token is not valid" });
  }
};

/**
 * Grant access to specific roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        msg: `User role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
