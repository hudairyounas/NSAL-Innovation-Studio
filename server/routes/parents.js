const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const FeeRecord = require("../models/FeeRecord");
const Certificate = require("../models/Certificate");
const Payment = require("../models/Payment");
const jwt = require("jsonwebtoken");
const { protect, authorize } = require("../middleware/auth");
const nodemailer = require("nodemailer");
const multer = require("multer");
const path = require("path");
const { storage } = require("../config/cloudinary");
const { generateRollNumber } = require("../utils/idGenerator");

const upload = multer({
  storage: storage,
  limits: { fileSize: 5000000 },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb("Error: Images Only!");
    }
  },
});

// For online admission (multi-file)
const admissionUpload = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "cnicFront", maxCount: 1 },
  { name: "cnicBack", maxCount: 1 },
  { name: "educationalCertificate", maxCount: 1 },
]);

// Function to send verification email to parents
const sendParentVerificationEmail = async (email, code) => {
  try {
    // If credentials are not provided, just log the code for testing
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("------------------------------------------");
      console.log(`[DEV MODE] Parent Verification Code for ${email}: ${code}`);
      console.log(
        "Detail: Set EMAIL_USER and EMAIL_PASS in .env to send real emails",
      );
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
      subject: "Verify Your Parent Account - NSAL Innovation Studio",
      text: `Your verification code is: ${code}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #2563eb;">NSAL Innovation Studio</h1>
          </div>
          <h2 style="color: #2563eb;">Verify Your Parent Account</h2>
          <p>Thank you for registering as a parent/guardian at NSAL Innovation Studio.</p>
          <p>Please use the following code to verify your email address and activate your account:</p>
          <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e40af; background: #f3f4f6; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0;">
            ${code}
          </div>
          <p>This code will allow you to:</p>
          <ul>
            <li>Access your parent dashboard</li>
            <li>Register your children for courses</li>
            <li>Monitor their progress</li>
          </ul>
          <p style="margin-top: 30px; font-size: 12px; color: #6b7280;">If you didn't create this account, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
          <p style="font-size: 11px; color: #9ca3af; text-align: center;">NSAL Innovation Studio - Empowering Future Innovators</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log("Parent verification email sent to:", email);
  } catch (error) {
    console.error("Error sending parent verification email:", error);
  }
};

/**
 * @route   POST /api/parents/register
 * @desc    Parent self-registration
 * @access  Public
 */
router.post("/register", async (req, res) => {
  const { name, email, phone, cnic, password, relationship, address } =
    req.body;

  try {
    // Check if user already exists
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ msg: "User with this email already exists" });
    }

    // Check if parent with CNIC exists
    if (cnic) {
      let existingParent = await Parent.findOne({ cnic });
      if (existingParent) {
        return res
          .status(400)
          .json({ msg: "Parent with this CNIC already exists" });
      }
    }

    // Generate verification code
    const verificationCode = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();

    // Create Parent Profile
    const parent = new Parent({
      name,
      email,
      phone,
      cnic,
      address,
      password,
      relationship: relationship || "Father",
      isVerified: false,
      verificationCode,
      students: [],
    });

    await parent.save();

    // Create User Account
    const user = new User({
      name,
      email,
      username: email.split("@")[0],
      password,
      role: "parent",
      referenceId: parent._id,
      refModel: "Parent",
      status: "active",
    });

    await user.save();

    // Send verification email
    await sendParentVerificationEmail(email, verificationCode);

    res.status(201).json({
      success: true,
      msg: "Parent account created. Please verify your email.",
      verificationRequired: true,
    });
  } catch (err) {
    console.error("Parent Registration Error:", err.message);

    // Handle MongoDB duplicate key error (11000)
    if (err.code === 11000) {
      let field = Object.keys(err.keyPattern)[0];
      let value = err.keyValue[field];
      let msg = `A parent with this ${field} already exists.`;

      if (field === "cnic") {
        msg = `A parent with CNIC "${value}" is already registered.`;
      } else if (field === "email") {
        msg = `A parent with email "${value}" is already registered.`;
      }

      return res.status(400).json({ msg });
    }

    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((val) => val.message);
      return res.status(400).json({ msg: messages.join(", ") });
    }

    res.status(500).json({
      msg: "Registration failed due to server error",
      error: err.message,
    });
  }
});

/**
 * @route   POST /api/parents/verify
 * @desc    Verify parent email
 * @access  Public
 */
router.post("/verify", async (req, res) => {
  const { email, code } = req.body;

  try {
    const parent = await Parent.findOne({ email });
    if (!parent) {
      return res.status(404).json({ msg: "Parent not found" });
    }

    if (parent.isVerified) {
      return res.status(400).json({ msg: "Account already verified" });
    }

    if (parent.verificationCode !== code) {
      return res.status(400).json({ msg: "Invalid verification code" });
    }

    parent.isVerified = true;
    parent.verificationCode = "";
    await parent.save();

    res.json({
      success: true,
      msg: "Email verified successfully. You can now log in.",
    });
  } catch (err) {
    console.error("Verification Error:", err.message);
    res.status(500).json({ msg: "Server Error" });
  }
});

/**
 * @route   POST /api/parents/login
 * @desc    Parent login
 * @access  Public
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const parent = await Parent.findOne({ email });
    if (!parent) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    if (!parent.isVerified) {
      return res.status(400).json({ msg: "Please verify your email first" });
    }

    const isMatch = await parent.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Generate JWT
    const payload = {
      user: {
        id: parent._id,
        role: "parent",
        refModel: "Parent",
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: parent._id,
            name: parent.name,
            email: parent.email,
            role: "parent",
            referenceId: parent._id,
          },
        });
      },
    );
  } catch (err) {
    console.error("Parent Login Error:", err.message);
    res.status(500).json({ msg: "Server Error" });
  }
});

/**
 * @route   POST /api/parents/register-student
 * @desc    Register a minor student (parent-controlled)
 * @access  Private/Parent
 */
router.post(
  "/register-student",
  protect,
  authorize("parent"),
  admissionUpload,
  async (req, res) => {
    const {
      name,
      fatherName,
      email,
      gender,
      dob,
      phone,
      cnic,
      qualification,
      lastInstitute,
      course,
      permanentAddress,
      currentAddress,
      password,
    } = req.body;

    try {
      const files = req.files || {};

      const imagePath = files.image ? files.image[0].path : "";
      if (!imagePath) {
        return res.status(400).json({ msg: "Profile picture is required" });
      }

      // Handle documents
      const documents = {
        cnicFront: files.cnicFront ? files.cnicFront[0].path : "",
        cnicBack: files.cnicBack ? files.cnicBack[0].path : "",
        educationalCertificate: files.educationalCertificate
          ? files.educationalCertificate[0].path
          : "",
      };
      // Get parent ID from authenticated user (_id for Mongoose objects)
      const parentId = req.user._id || req.user.id;

      // Check if student email already exists
      let existingStudent = await Student.findOne({ email });
      if (existingStudent) {
        return res
          .status(400)
          .json({ msg: "Student with this email already exists" });
      }

      // Calculate age from DOB
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      const isMinor = age < 18;

      // Create Student
      const student = new Student({
        name,
        fatherName,
        email,
        gender,
        dob,
        phone,
        cnic,
        qualification,
        lastInstitute,
        course,
        permanentAddress,
        currentAddress,
        password,
        image: imagePath,
        documents,
        rollNumber: await generateRollNumber(),
        status: "Approved", // Auto-approve for parent-registered students
        isVerified: true, // Auto-verify
        isMinor,
        guardianId: parentId,
        parentalConsentGiven: true,
        parentalConsentDate: new Date(),
        canLoginIndependently: !isMinor, // Minors cannot login independently
      });

      await student.save();

      // Link student to parent
      const parent = await Parent.findById(parentId);
      if (!parent) {
        return res.status(404).json({ msg: "Parent not found" });
      }

      if (!parent.students.includes(student._id)) {
        parent.students.push(student._id);
        await parent.save();
      }

      // Create User account for student if they can login independently
      if (!isMinor) {
        const studentUser = new User({
          name,
          email,
          username: email.split("@")[0],
          password,
          role: "student",
          referenceId: student._id,
          refModel: "Student",
          status: "active",
        });
        await studentUser.save();
      }

      res.status(201).json({
        success: true,
        msg: "Student registered successfully",
        student: {
          id: student._id,
          name: student.name,
          isMinor,
          canLoginIndependently: student.canLoginIndependently,
        },
      });
    } catch (err) {
      console.error("Register Student Error:", err.message);

      // Handle MongoDB duplicate key error (11000)
      if (err.code === 11000) {
        let field = Object.keys(err.keyPattern)[0];
        let value = err.keyValue[field];
        let msg = `A student with this ${field} already exists.`;

        if (field === "cnic") {
          msg = `A student with CNIC "${value}" is already registered.`;
        } else if (field === "email") {
          msg = `A student with email "${value}" is already registered.`;
        }

        return res.status(400).json({ msg });
      }

      // Handle Mongoose validation errors
      if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((val) => val.message);
        return res.status(400).json({ msg: messages.join(", ") });
      }

      res.status(500).json({
        msg: "Registration failed due to server error",
        error: err.message,
      });
    }
  },
);

/**
 * @route   GET /api/parents/my-students
 * @desc    Get parent's linked students
 * @access  Private/Parent
 */
router.post("/my-students", protect, authorize("parent"), async (req, res) => {
  try {
    // If the logged-in user is a "User" document (generic login), they will have a referenceId pointing to the Parent.
    // If they are a "Parent" document (parent specific login), they are the parent.
    let parentId = req.user._id || req.user.id;

    // Check if we need to use the reference ID
    if (req.user.referenceId && req.user.role === "parent") {
      parentId = req.user.referenceId;
    }

    const parent = await Parent.findById(parentId).populate(
      "students",
      "name email dob course status isMinor enrollmentStatus",
    );

    if (!parent) {
      return res.status(404).json({ msg: "Parent not found" });
    }

    res.json(parent.students);
  } catch (err) {
    console.error("Get My Students Error:", err.message);
    res.status(500).json({ msg: "Server Error" });
  }
});

/**
 * @route   POST /api/parents
 * @desc    Create a parent and associated user account (Admin)
 * @access  Private/Admin
 */
router.post("/", protect, authorize("admin"), async (req, res) => {
  const {
    name,
    email,
    phone,
    cnic,
    password,
    studentIds,
    address,
    relationship,
  } = req.body;

  try {
    // Check if user already exists
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ msg: "User with this email already exists" });
    }

    // Create Parent Profile
    const parent = new Parent({
      name,
      email,
      phone,
      cnic,
      address,
      password,
      relationship: relationship || "Father",
      isVerified: true, // Admin-created parents are auto-verified
      students: studentIds || [],
    });

    await parent.save();

    // Create User Account
    const user = new User({
      name,
      email,
      username: email.split("@")[0],
      password,
      role: "parent",
      referenceId: parent._id,
      refModel: "Parent",
      status: "active",
    });

    await user.save();

    res.status(201).json({
      success: true,
      parent,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Create Parent Error:", err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   GET /api/parents
 * @desc    Get all parents
 * @access  Private/Admin
 */
router.get("/", protect, authorize("admin"), async (req, res) => {
  try {
    const parents = await Parent.find()
      .populate("students", "name email")
      .sort({ createdAt: -1 });
    res.json(parents);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   DELETE /api/parents/:id
 * @desc    Delete parent and user account
 * @access  Private/Admin
 */
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const parent = await Parent.findById(req.params.id);
    if (!parent) return res.status(404).json({ msg: "Parent not found" });

    // Delete User
    await User.findOneAndDelete({
      referenceId: parent._id,
      refModel: "Parent",
    });

    // Delete Parent
    await Parent.findByIdAndDelete(req.params.id);

    res.json({ msg: "Parent and associated user account removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   GET /api/parents/student-activity/:studentId
 * @desc    Get activity summary for a student (Parent Access)
 * @access  Private/Parent
 */
router.get(
  "/student-activity/:studentId",
  protect,
  authorize("parent"),
  async (req, res) => {
    try {
      const parentId = req.user._id || req.user.id;
      const { studentId } = req.params;

      // Verify parent owns this student
      const parent = await Parent.findById(parentId);
      if (!parent) return res.status(404).json({ msg: "Parent not found" });

      const isOwner = parent.students.some((id) => id.toString() === studentId);
      console.log(
        `[DEBUG] Parent ${parentId} visibility check for student ${studentId}: ${isOwner}`,
      );

      if (!isOwner) {
        return res
          .status(403)
          .json({ msg: "Not authorized to view this student detail" });
      }

      // Fetch basic activity data
      const [student, lastAttendance, lastFee, certificates] =
        await Promise.all([
          Student.findById(studentId).select(
            "name email course status enrollmentStatus",
          ),
          Attendance.findOne({ studentId }).sort({ date: -1 }),
          FeeRecord.findOne({ student: studentId }).sort({ lastUpdated: -1 }),
          Certificate.find({ studentId }).sort({ issueDate: -1 }),
        ]);

      res.json({
        student,
        overview: {
          lastAttendance: lastAttendance
            ? { date: lastAttendance.date, status: lastAttendance.status }
            : null,
          feeStatus: lastFee
            ? {
                status: lastFee.status,
                total: lastFee.totalAmount,
                paid: lastFee.paidAmount,
              }
            : null,
          certificatesCount: certificates.length,
        },
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   GET /api/parents/student-attendance/:studentId
 * @desc    Get detailed attendance history for a student (Parent Access)
 * @access  Private/Parent
 */
router.get(
  "/student-attendance/:studentId",
  protect,
  authorize("parent"),
  async (req, res) => {
    try {
      const parentId = req.user._id || req.user.id;
      const { studentId } = req.params;

      const parent = await Parent.findById(parentId);
      if (!parent.students.some((id) => id.toString() === studentId)) {
        return res
          .status(403)
          .json({ msg: "Not authorized to view this student" });
      }

      const attendance = await Attendance.find({ studentId })
        .populate("courseId", "title")
        .sort({ date: -1 });

      res.json(attendance);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   GET /api/parents/student-fees/:studentId
 * @desc    Get detailed fee history for a student (Parent Access)
 * @access  Private/Parent
 */
router.get(
  "/student-fees/:studentId",
  protect,
  authorize("parent"),
  async (req, res) => {
    try {
      const parentId = req.user._id || req.user.id;
      const { studentId } = req.params;

      const parent = await Parent.findById(parentId);
      if (!parent) return res.status(404).json({ msg: "Parent not found" });

      if (!parent.students.some((id) => id.toString() === studentId)) {
        console.log(
          `[DEBUG] Parent ${parentId} denied fee access for student ${studentId}`,
        );
        return res
          .status(403)
          .json({ msg: "Not authorized to view fees for this student" });
      }

      console.log(`[DEBUG] Fetching fees for student: ${studentId}`);
      const feeRecords = await FeeRecord.find({ student: studentId })
        .populate("course", "title")
        .populate("feeStructureId", "title feeType")
        .sort({ createdAt: -1 });

      const payments = await Payment.find({ studentId })
        .populate("feeRecordId", "feePeriod")
        .sort({ paymentDate: -1 });

      res.json({
        feeRecords,
        payments,
        debug: {
          recordsFound: feeRecords.length,
          paymentsFound: payments.length,
        },
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   GET /api/parents/student-certificates/:studentId
 * @desc    Get student's certificates (Parent Access)
 * @access  Private/Parent
 */
router.get(
  "/student-certificates/:studentId",
  protect,
  authorize("parent"),
  async (req, res) => {
    try {
      const parentId = req.user._id || req.user.id;
      const { studentId } = req.params;

      const parent = await Parent.findById(parentId);
      if (!parent.students.some((id) => id.toString() === studentId)) {
        return res
          .status(403)
          .json({ msg: "Not authorized to view this student" });
      }

      const certificates = await Certificate.find({ studentId }).sort({
        issueDate: -1,
      });

      res.json(certificates);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

/**
 * @route   PUT /api/parents/:id/link
 * @desc    Link a student to a parent
 * @access  Private/Admin
 */
router.put("/:id/link", protect, authorize("admin"), async (req, res) => {
  try {
    const parent = await Parent.findById(req.params.id);
    if (!parent) return res.status(404).json({ msg: "Parent not found" });

    const { studentId } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ msg: "Student not found" });

    // Check if already linked
    if (parent.students.includes(studentId)) {
      return res
        .status(400)
        .json({ msg: "Student already linked to this parent" });
    }

    parent.students.push(studentId);
    await parent.save();

    // Also update student's guardianId if not set?
    // For now, we just link them for visibility.
    // Optionally we can update student.guardianId = parent._id
    if (!student.guardianId) {
      student.guardianId = parent._id;
      await student.save();
    }

    const updatedParent = await Parent.findById(req.params.id).populate(
      "students",
      "name email",
    );

    res.json(updatedParent.students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @route   PUT /api/parents/:id/unlink
 * @desc    Unlink a student from a parent
 * @access  Private/Admin
 */
router.put("/:id/unlink", protect, authorize("admin"), async (req, res) => {
  try {
    const parent = await Parent.findById(req.params.id);
    if (!parent) return res.status(404).json({ msg: "Parent not found" });

    const { studentId } = req.body;

    // Remove from array
    parent.students = parent.students.filter(
      (id) => id.toString() !== studentId,
    );
    await parent.save();

    const updatedParent = await Parent.findById(req.params.id).populate(
      "students",
      "name email",
    );

    res.json(updatedParent.students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
