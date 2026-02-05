const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const { cloudinary, storage } = require("../config/cloudinary");
const Course = require("../models/Course");
const FeeRecord = require("../models/FeeRecord");
const { protect, authorize } = require("../middleware/auth");
const { generateRollNumber } = require("../utils/idGenerator");
const Attendance = require("../models/Attendance");
const Certificate = require("../models/Certificate");
const Payment = require("../models/Payment");
const User = require("../models/User");
const Parent = require("../models/Parent");

const upload = multer({
  storage: storage,
  limits: { fileSize: 5000000 },
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// For online admission (multi-file)
const admissionUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "cnicFront", maxCount: 1 },
  { name: "cnicBack", maxCount: 1 },
  { name: "educationalCertificate", maxCount: 1 },
]);

function checkFileType(file, cb) {
  const filetypes = /jpeg|jpg|png|gif|webp/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb("Error: Images Only!");
  }
}
// const auth = require('../middleware/auth'); // TODO: Add auth middleware for protected routes

// Student Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    console.log("Login attempt for:", email);

    let student = await Student.findOne({ email });
    if (!student) {
      console.log("Student not found:", email);
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    if (!student.password) {
      console.error("Student has no password set:", student._id);
      return res.status(500).json({ msg: "Account configuration error" });
    }

    const isMatch = await student.matchPassword(password);

    if (!isMatch) return res.status(400).json({ msg: "Invalid Credentials" });

    // Pending students cannot login? Optionally restrict:
    // if (student.status !== 'Approved') return res.status(400).json({ msg: 'Admission pending' });

    const payload = { student: { id: student.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          studentId: student.id,
          name: student.name,
          image: student.image,
          email: student.email,
          isFirstLogin: student.isFirstLogin,
          feePayer: student.feePayer,
        });
      },
    );
  } catch (err) {
    console.error("Login Server Error:", err);
    res.status(500).send("Server Error: " + err.message);
  }
});

// Submit Admission (Public)
// Configure Nodemailer
const nodemailer = require("nodemailer");

// Function to send verification email
const sendVerificationEmail = async (email, code) => {
  try {
    // If credentials are not provided, just log the code for testing
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("------------------------------------------");
      console.log(`[DEV MODE] Verification Code for ${email}: ${code}`);
      console.log("Detail: Set EMAIL_USER and EMAIL_PASS to send real emails");
      console.log("------------------------------------------");
      return;
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify Your Admission - NSAL Innovation Studio",
      text: `Your verification code is: ${code}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">Verify Your Email</h2>
          <p>Thank you for applying to NSAL Innovation Studio.</p>
          <p>Please use the following code to verify your email address and complete your application:</p>
          <div style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1e40af; background: #f3f4f6; padding: 15px; display: inline-block; border-radius: 8px;">
            ${code}
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you didn't request this, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Verification email sent to:", email);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const sendPasswordResetEmail = async (email, code) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("------------------------------------------");
      console.log(`[DEV MODE] Reset Code for ${email}: ${code}`);
      console.log("------------------------------------------");
      return;
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Reset Your Password - NSAL Innovation Studio",
      text: `Your password reset code is: ${code}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #2563eb;">Reset Your Password</h2>
          <p>You requested to reset your password for NSAL Innovation Studio.</p>
          <p>Please use the following code to reset your password:</p>
          <div style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #1e40af; background: #f3f4f6; padding: 15px; display: inline-block; border-radius: 8px;">
            ${code}
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #6b7280;">If you didn't request this, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Password reset email sent to:", email);
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");

// Rate limit for admission submissions: 5 requests per 15 minutes per IP
const admissionLimiter =
  process.env.NODE_ENV === "production"
    ? rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 5,
        message: {
          msg: "Too many admission attempts, please try again after 15 minutes",
        },
      })
    : (req, res, next) => next();

// Validation middleware for admission
const validateAdmission = [
  body("email").isEmail().withMessage("Invalid email format").normalizeEmail(),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
  body("name").notEmpty().withMessage("Name is required").trim().escape(),
  body("fatherName")
    .notEmpty()
    .withMessage("Father's name is required")
    .trim()
    .escape(),
  body("dob")
    .notEmpty()
    .withMessage("Date of Birth is required")
    .isDate()
    .withMessage("Invalid date format"),
  body("phone")
    .matches(/^03[0-9]{2}-[0-9]{7}$/)
    .withMessage("Invalid phone format (03xx-xxxxxxx)"),
  body("cnic")
    .matches(/^[0-9]{5}-[0-9]{7}-[0-9]$/)
    .withMessage("Invalid CNIC format (xxxxx-xxxxxxx-x)"),
  body("qualification")
    .notEmpty()
    .withMessage("Qualification is required")
    .trim()
    .escape(),
  body("lastInstitute")
    .notEmpty()
    .withMessage("Last institute is required")
    .trim()
    .escape(),
  body("course").notEmpty().withMessage("Course selection is required"),
  body("permanentAddress")
    .notEmpty()
    .withMessage("Permanent address is required")
    .trim()
    .escape(),
  body("currentAddress")
    .notEmpty()
    .withMessage("Current address is required")
    .trim()
    .escape(),
];

// Submit Admission (Public)
router.post(
  "/",
  admissionLimiter,
  admissionUpload,
  validateAdmission,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const files = req.files || {};

      const imagePath = files.image ? files.image[0].path : "";
      if (!imagePath) {
        return res.status(400).json({ msg: "Profile picture is required" });
      }

      // Handle optional/required documents
      const documents = {
        cnicFront: files.cnicFront ? files.cnicFront[0].path : "",
        cnicBack: files.cnicBack ? files.cnicBack[0].path : "",
        educationalCertificate: files.educationalCertificate
          ? files.educationalCertificate[0].path
          : "",
      };

      // Check if email or CNIC already exists
      const { email, cnic } = req.body;
      let existingUser = await Student.findOne({
        $or: [{ email }, { cnic }],
      });

      if (existingUser) {
        const field = existingUser.email === email ? "Email" : "CNIC";
        return res.status(400).json({ msg: `${field} is already registered` });
      }

      // Generate 6 digit code
      const verificationCode = Math.floor(
        100000 + Math.random() * 900000,
      ).toString();

      let guardianId = null;
      if (req.body.feePayer === "guardian" && req.body.guardianEmail) {
        let parent = await Parent.findOne({ email: req.body.guardianEmail });
        if (!parent) {
          const randomPassword = Math.random().toString(36).slice(-8);
          parent = new Parent({
            name: req.body.guardianName,
            email: req.body.guardianEmail,
            phone: req.body.guardianPhone,
            relationship: req.body.guardianRelationship,
            password: randomPassword,
          });
          await parent.save();

          // Create User for parent
          await User.create({
            name: parent.name,
            username:
              parent.email.split("@")[0] + Math.floor(Math.random() * 1000),
            email: parent.email,
            password: parent.password,
            role: "parent",
            referenceId: parent._id,
            refModel: "Parent",
            status: "active",
          });
        }
        guardianId = parent._id;
      }

      const newStudent = new Student({
        ...req.body,
        image: imagePath,
        documents,
        verificationCode,
        isVerified: false,
        guardianId: guardianId || req.body.guardianId,
        isFirstLogin: true, // Ensure it's true by default
      });

      const student = await newStudent.save();

      // If parent was found/created, link student to them
      if (guardianId) {
        await Parent.findByIdAndUpdate(guardianId, {
          $addToSet: { students: student._id },
        });
      }

      await sendVerificationEmail(student.email, verificationCode);

      res.json({
        msg: "Admission submitted successfully. Please verify your email.",
        email: student.email,
      });
    } catch (err) {
      console.error("Admission Error:", err.message);

      if (err.code === 11000) {
        let field = Object.keys(err.keyPattern)[0];
        let msg = `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } is already registered`;
        return res.status(400).json({ msg });
      }

      if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({ msg: messages.join(", ") });
      }

      res
        .status(500)
        .json({ msg: "Admission submission failed", error: err.message });
    }
  },
);

// Verify Email Route
router.post("/verify", async (req, res) => {
  const { email, code } = req.body;
  try {
    const student = await Student.findOne({ email });

    if (!student) {
      return res.status(400).json({ msg: "Student not found" });
    }

    if (student.isVerified) {
      return res.status(400).json({ msg: "Account already verified" });
    }

    if (student.verificationCode !== code) {
      return res.status(400).json({ msg: "Invalid verification code" });
    }

    student.isVerified = true;
    student.verificationCode = undefined; // Clear code after success
    await student.save();

    // Automatically create a User account for login
    const User = require("../models/User");
    let user = await User.findOne({ email: student.email });

    if (!user) {
      await User.create({
        name: student.name,
        username:
          student.username ||
          student.email.split("@")[0] + Math.floor(Math.random() * 1000),
        email: student.email,
        password: student.password, // Reuse existing hash
        role: "student",
        referenceId: student._id,
        refModel: "Student",
        status: "active",
      });
      console.log(
        `User account created for verified student: ${student.email}`,
      );
    }

    res.json({ msg: "Email verified successfully! You can now login." });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Forgot Password Route
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(404).json({ msg: "Student with this email not found" });
    }

    // Generate 6 digit code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    student.resetPasswordCode = resetCode;
    student.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await student.save();

    await sendPasswordResetEmail(student.email, resetCode);

    res.json({ msg: "Password reset code sent to your email" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/students/payer-selection
// @desc    Set who will pay the fee and optionally register guardian
// @access  Private (Student)
router.post("/payer-selection", protect, async (req, res) => {
  const { payerType, guardianDetails } = req.body;
  try {
    const studentId = req.user.referenceId || req.user._id;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ msg: "Student not found" });

    student.feePayer = payerType;
    student.isFirstLogin = false;

    if (payerType === "guardian" && guardianDetails) {
      // Create or update Parent/Guardian record
      let parent = await Parent.findOne({ email: guardianDetails.email });
      if (!parent) {
        // Generate a random password for the new parent account
        const randomPassword = Math.random().toString(36).slice(-8);
        parent = new Parent({
          name: guardianDetails.name,
          email: guardianDetails.email,
          phone: guardianDetails.phone,
          relationship: guardianDetails.relationship,
          password: randomPassword, // In a real app, we'd send them an email to set password
          students: [student._id],
        });
        await parent.save();

        // Also create a User record for the parent login
        await User.create({
          name: parent.name,
          username:
            parent.email.split("@")[0] + Math.floor(Math.random() * 1000),
          email: parent.email,
          password: parent.password,
          role: "parent",
          referenceId: parent._id,
          refModel: "Parent",
          status: "active",
        });
      } else {
        // Link student if not already linked
        if (!parent.students.includes(student._id)) {
          parent.students.push(student._id);
          await parent.save();
        }
      }
      student.guardianId = parent._id;
    }

    await student.save();

    // Update notificationRecipientEmail for existing FeeRecords of this student
    const recipientEmail =
      payerType === "student" ? student.email : guardianDetails?.email;
    if (recipientEmail) {
      await FeeRecord.updateMany(
        { student: student._id },
        {
          payerType,
          notificationRecipientEmail: recipientEmail,
          payerId: payerType === "student" ? student._id : student.guardianId,
          payerTypeModel: payerType === "student" ? "Student" : "Parent",
        },
      );
    }

    res.json({ msg: "Payer selection saved successfully", student });
  } catch (err) {
    console.error("Payer Selection Error:", err.message);
    res.status(500).send("Server Error");
  }
});

// Reset Password Route
router.post("/reset-password", async (req, res) => {
  const { email, code, newPassword } = req.body;
  try {
    const student = await Student.findOne({
      email,
      resetPasswordCode: code,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!student) {
      return res.status(400).json({ msg: "Invalid or expired reset code" });
    }

    // Set new password (pre-save hook will hash it)
    student.password = newPassword;
    student.resetPasswordCode = undefined;
    student.resetPasswordExpires = undefined;
    await student.save();

    res.json({ msg: "Password reset successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Get Single Student (Protected - TODO)
router.get(
  "/:id",
  protect,
  authorize("admin", "teacher", "student"),
  async (req, res) => {
    try {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ msg: "Student not found" });
      res.json(student);
    } catch (err) {
      console.error(err.message);
      if (err.kind === "ObjectId")
        return res.status(404).json({ msg: "Student not found" });
      res.status(500).send("Server Error");
    }
  },
);

// Get All Students (Protected - TODO)
router.get("/", protect, authorize("admin", "teacher"), async (req, res) => {
  try {
    const students = await Student.find().sort({ admissionDate: -1 });
    res.json(students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Update Student Status (Protected - TODO)
// Update Student Status (Protected - TODO)
// Now also supports updating profile (image etc)
router.put(
  "/:id",
  protect,
  authorize("admin", "teacher", "student"),
  upload.single("image"),
  async (req, res) => {
    try {
      let student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ msg: "Student not found" });

      const updateData = { ...req.body };

      if (req.file) {
        updateData.image = req.file.path;
      }

      // Auto-generate Roll Number if approved
      if (updateData.status === "Approved" && !student.rollNumber) {
        updateData.rollNumber = await generateRollNumber();
      }

      // Prevent atomic update error by ensuring updateData is not empty/undefined
      if (Object.keys(updateData).length === 0) {
        return res.json(student);
      }

      student = await Student.findByIdAndUpdate(
        req.params.id,
        { $set: updateData },
        { new: true },
      );

      // Auto-create Fee Record if approved
      if (updateData.status === "Approved") {
        try {
          const courseParams = await Course.findOne({ title: student.course });
          if (courseParams) {
            let existingFee = await FeeRecord.findOne({
              student: student._id,
              course: courseParams._id,
            });
            if (!existingFee) {
              await FeeRecord.create({
                student: student._id,
                course: courseParams._id,
                totalAmount: courseParams.fee,
                status: "Pending",
                installments: [], // Can be customized later
              });
              console.log(`Fee record created for ${student.name}`);
            }
          }
        } catch (feeErr) {
          console.error("Error creating fee record:", feeErr);
          // Don't fail the request, just log
        }
      }

      res.json(student);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

// Helper to delete from Cloudinary
const deleteFromCloudinary = async (url) => {
  if (!url || !url.includes("cloudinary.com")) return;
  try {
    const parts = url.split("/");
    const uploadIndex = parts.indexOf("upload");
    if (uploadIndex !== -1) {
      // The public_id starts after the version part (e.g., v123456789)
      const publicIdWithExt = parts.slice(uploadIndex + 2).join("/");
      const publicId = publicIdWithExt.split(".")[0];
      await cloudinary.uploader.destroy(publicId);
      console.log(`Deleted Cloudinary asset: ${publicId}`);
    }
  } catch (err) {
    console.error("Cloudinary deletion failed:", err.message);
  }
};

// Delete Student (Cascading Delete)
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  const studentId = req.params.id;
  try {
    let student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ msg: "Student not found" });

    console.log(
      `Starting cascading delete for student: ${student.name} (${studentId})`,
    );

    // 0. Delete images from Cloudinary
    try {
      if (student.image) await deleteFromCloudinary(student.image);
      if (student.documents) {
        const docs = student.documents;
        if (docs.cnicFront) await deleteFromCloudinary(docs.cnicFront);
        if (docs.cnicBack) await deleteFromCloudinary(docs.cnicBack);
        if (docs.educationalCertificate)
          await deleteFromCloudinary(docs.educationalCertificate);
        if (docs.formB) await deleteFromCloudinary(docs.formB);
      }
    } catch (imgErr) {
      console.error("Error during Cloudinary cleanup:", imgErr.message);
    }

    // 1. Delete Attendance records
    await Attendance.deleteMany({ studentId });
    console.log(`Deleted attendance for ${studentId}`);

    // 2. Delete Certificate records
    await Certificate.deleteMany({ studentId });
    console.log(`Deleted certificates for ${studentId}`);

    // 3. Delete FeeRecord records
    await FeeRecord.deleteMany({ student: studentId });
    console.log(`Deleted fee records for ${studentId}`);

    // 4. Delete Payment records
    await Payment.deleteMany({ studentId });
    console.log(`Deleted payments for ${studentId}`);

    // 5. Delete User record (Student's login account)
    await User.deleteMany({ referenceId: studentId, refModel: "Student" });
    console.log(`Deleted user account for ${studentId}`);

    // 6. Remove student from Parent records
    await Parent.updateMany(
      { students: studentId },
      { $pull: { students: studentId } },
    );
    console.log(`Removed ${studentId} from parent records`);

    // 7. Decrement Course enrollment counts
    try {
      if (student.course) {
        await Course.findOneAndUpdate(
          { title: student.course },
          { $inc: { currentEnrollment: -1 } },
        );
      }
      if (student.enrolledCourses && student.enrolledCourses.length > 0) {
        const courseIds = student.enrolledCourses.map((ec) => ec.courseId);
        await Course.updateMany(
          { _id: { $in: courseIds } },
          { $inc: { currentEnrollment: -1 } },
        );
      }
      console.log(`Decremented enrollment counts for courses`);
    } catch (courseErr) {
      console.error(
        "Error updating course enrollment counts:",
        courseErr.message,
      );
    }

    // 8. Delete the Student record itself
    await Student.findByIdAndDelete(studentId);
    console.log(`Deleted student record ${studentId}`);

    res.json({ msg: "Student and all associated data removed successfully" });
  } catch (err) {
    console.error("Cascading delete error:", err.message);
    res.status(500).send("Server Error: " + err.message);
  }
});

module.exports = router;
