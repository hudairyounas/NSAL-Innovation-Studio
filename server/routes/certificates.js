const express = require("express");
const router = express.Router();
const Certificate = require("../models/Certificate");
const Student = require("../models/Student");
const Course = require("../models/Course");
const FeeRecord = require("../models/FeeRecord");
const {
  generateCertificateHash,
  generatePDF,
} = require("../utils/certificateUtils");
const { protect, authorize } = require("../middleware/auth");
const rateLimit = require("express-rate-limit");

// Rate limiter for verification API
const verifyLimiter =
  process.env.NODE_ENV === "production"
    ? rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // Limit each IP to 100 requests per windowMs
        message: "Too many verification attempts, please try again later.",
      })
    : (req, res, next) => next();

// @route   POST /api/certificates/issue
// @desc    Issue a new certificate (Admin only)
// @access  Private (TODO: Add admin check middleware)
router.post("/issue", protect, authorize("admin"), async (req, res) => {
  const { studentId, courseId, expiryDate } = req.body;

  try {
    const student = await Student.findById(studentId);
    const course = await Course.findById(courseId);

    if (!student || !course) {
      return res.status(404).json({ msg: "Student or Course not found" });
    }

    // Check Fee Status
    const feeRecord = await FeeRecord.findOne({
      student: student._id,
      course: course._id,
    });
    if (feeRecord && feeRecord.status !== "Paid") {
      return res.status(400).json({
        msg: `Cannot issue certificate. Fees are ${
          feeRecord.status
        } (Pending: ${feeRecord.totalAmount - feeRecord.paidAmount})`,
      });
    }
    // Optional: if no fee record exists, do we block?
    // For now allow, effectively assuming legacy students are paid or manual override.

    // Check if certificate already exists for this student and course
    let existing = await Certificate.findOne({
      studentId,
      courseId,
      status: "Issued",
    });
    if (existing) {
      return res
        .status(400)
        .json({ msg: "Certificate already issued for this course" });
    }

    const certificateId = `NSAL-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`;

    const certData = {
      certificateId,
      studentId: student._id,
      studentName: student.name,
      courseId: course._id,
      courseTitle: course.title,
      issueDate: new Date(),
    };

    const hash = generateCertificateHash(certData);

    const certificate = new Certificate({
      ...certData,
      expiryDate,
      hash,
    });

    const verificationUrl = `${
      process.env.CLIENT_URL || "http://localhost:5173"
    }/verify/${certificateId}`;
    const pdfPath = await generatePDF(certificate, verificationUrl);

    certificate.pdfUrl = pdfPath;
    await certificate.save();

    res.json(certificate);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/certificates/revoke/:id
// @desc    Revoke a certificate (Admin only)
// @access  Private
router.post("/revoke/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ msg: "Certificate not found" });
    }

    certificate.status = "Revoked";
    await certificate.save();

    res.json({ msg: "Certificate revoked successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/certificates/verify/:certificateId
// @desc    Verify a certificate (Public)
// @access  Public
router.get("/verify/:certificateId", verifyLimiter, async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId,
    });

    if (!certificate) {
      return res
        .status(404)
        .json({ valid: false, msg: "Certificate not found" });
    }

    // Verify Hash Integrity
    const currentHash = generateCertificateHash({
      certificateId: certificate.certificateId,
      studentId: certificate.studentId,
      courseId: certificate.courseId,
      issueDate: certificate.issueDate,
    });

    if (currentHash !== certificate.hash) {
      return res.status(400).json({
        valid: false,
        msg: "Certificate data has been tampered with!",
      });
    }

    if (certificate.status === "Revoked") {
      return res
        .status(200)
        .json({ valid: false, msg: "This certificate has been revoked." });
    }

    res.json({ valid: true, certificate });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/certificates/student/:studentId
// @desc    Get all certificates for a student
// @access  Private
router.get("/student/:studentId", async (req, res) => {
  try {
    const certificates = await Certificate.find({
      studentId: req.params.studentId,
    }).sort({ issueDate: -1 });
    res.json(certificates);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/certificates/all
// @desc    Get all certificates (Admin only)
// @access  Private
router.get("/all", protect, authorize("admin"), async (req, res) => {
  try {
    const certificates = await Certificate.find().sort({ issueDate: -1 });
    res.json(certificates);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
