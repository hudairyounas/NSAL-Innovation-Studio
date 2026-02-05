const express = require("express");
const router = express.Router();
const FeeRecord = require("../models/FeeRecord");
const Student = require("../models/Student");
const Course = require("../models/Course");
const FeeStructure = require("../models/FeeStructure");
const Payment = require("../models/Payment");
const Parent = require("../models/Parent");
const { protect, authorize } = require("../middleware/auth");
// const admin = require("../middleware/admin"); // Assuming admin middleware exists

const generateReceipt = require("../utils/receiptGenerator");
const { sendFeeReceiptEmail } = require("../utils/emailUtils");

// @route   GET api/fees/structures
// @desc    Get all fee structures
// @access  Admin
router.get("/structures", protect, async (req, res) => {
  try {
    const structures = await FeeStructure.find().populate("course", "title");
    res.json(structures);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST api/fees/structures
// @desc    Create a new fee structure
// @access  Admin
router.post("/structures", protect, async (req, res) => {
  const { title, courseId, batch, feeType, amount, lateFee, description } =
    req.body;

  try {
    const structure = new FeeStructure({
      title,
      course: courseId,
      batch,
      feeType,
      amount,
      lateFee,
      description,
    });

    await structure.save();
    res.json(structure);
  } catch (err) {
    console.error("Fee Structure Creation Error:", err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST api/fees/assign
// @desc    Assign a fee structure to a student
// @access  Admin
router.post("/assign", protect, async (req, res) => {
  const { studentId, structureId, feePeriod, discount } = req.body;

  try {
    const structure = await FeeStructure.findById(structureId);
    if (!structure) {
      return res.status(404).json({ msg: "Fee structure not found" });
    }

    // Check if record for this period already exists
    let existingRecord = await FeeRecord.findOne({
      student: studentId,
      feePeriod: feePeriod,
      feeStructureId: structureId,
    });

    if (existingRecord) {
      return res
        .status(400)
        .json({ msg: "Fee already assigned for this period" });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ msg: "Student not found" });

    // Determine notification email based on student's preference
    let notificationEmail = student.email;
    let payerId = student._id;
    let payerTypeModel = "Student";

    if (student.feePayer === "guardian" && student.guardianId) {
      const parent = await Parent.findById(student.guardianId);
      if (parent) {
        notificationEmail = parent.email;
        payerId = parent._id;
        payerTypeModel = "Parent";
      }
    }

    const feeRecord = new FeeRecord({
      student: studentId,
      course: structure.course,
      feeStructureId: structureId,
      feePeriod: feePeriod,
      totalAmount: structure.amount,
      discount: discount || 0,
      lateFee: structure.lateFee || 0,
      status: "Pending",
      payerType: student.feePayer || "student",
      payerId: payerId,
      payerTypeModel: payerTypeModel,
      notificationRecipientEmail: notificationEmail,
    });

    await feeRecord.save();
    res.json(feeRecord);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees/stats
// @desc    Get fee analytics
// @access  Admin
router.get("/stats", protect, async (req, res) => {
  try {
    const totalCollected = await FeeRecord.aggregate([
      { $group: { _id: null, total: { $sum: "$paidAmount" } } },
    ]);

    const statusCounts = await FeeRecord.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const pendingAmount = await FeeRecord.aggregate([
      {
        $project: {
          pending: { $subtract: ["$totalAmount", "$paidAmount"] },
        },
      },
      { $group: { _id: null, total: { $sum: "$pending" } } },
    ]);

    res.json({
      totalCollected: totalCollected[0]?.total || 0,
      statusCounts: statusCounts,
      totalPending: pendingAmount[0]?.total || 0,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees/student/:id
// @desc    Get fee record by student ID
// @access  Private (Admin or Self)
router.get("/student/:id", protect, async (req, res) => {
  try {
    const feeRecord = await FeeRecord.findOne({ student: req.params.id })
      .populate("course", "title fee")
      .populate("student", "name email");

    if (!feeRecord) {
      return res.status(404).json({ msg: "Fee record not found" });
    }

    res.json(feeRecord);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST api/fees/pay
// @desc    Record a fee payment (Audit-safe)
// @access  Admin
router.post("/pay", protect, async (req, res) => {
  const {
    feeRecordId,
    studentId,
    courseId,
    amount,
    date,
    type, // mapped to paymentMode
    transactionId,
    remarks,
  } = req.body;

  try {
    let feeRecord;
    if (feeRecordId) {
      feeRecord = await FeeRecord.findById(feeRecordId)
        .populate("student")
        .populate("course");
    } else {
      feeRecord = await FeeRecord.findOne({
        student: studentId,
        course: courseId,
      })
        .populate("student")
        .populate("course");
    }

    if (!feeRecord) {
      return res.status(404).json({ msg: "Fee record not found" });
    }

    const numericAmount = Number(amount);

    // 1. Create Audit-safe Payment Record
    const payment = new Payment({
      feeRecordId: feeRecord._id,
      studentId: feeRecord.student._id,
      amount: numericAmount,
      paymentMode: type || "Manual",
      paymentDate: date || Date.now(),
      transactionId,
      remarks,
      createdBy: req.user._id,
    });

    // 2. Add to FeeRecord transactions (Legacy compatibility)
    const transaction = {
      amount: numericAmount,
      date: date || Date.now(),
      type: type || "Manual",
      transactionId,
      remarks,
    };

    // Generate Receipt (PDF)
    try {
      const receiptUrl = await generateReceipt(
        transaction,
        feeRecord.student,
        feeRecord.course,
      );
      transaction.receiptUrl = receiptUrl;
      payment.receiptUrl = receiptUrl; // Save to Payment record too
    } catch (pdfErr) {
      console.error("PDF Generation failed:", pdfErr);
    }

    await payment.save();
    feeRecord.transactions.push(transaction);

    // 3. Update FeeRecord Totals
    feeRecord.paidAmount += numericAmount;

    // 4. Update Overall Status
    const remaining =
      feeRecord.totalAmount - feeRecord.paidAmount - feeRecord.discount;
    if (remaining <= 0) {
      feeRecord.status = "Paid";
    } else if (feeRecord.paidAmount > 0) {
      feeRecord.status = "Partially Paid";
    } else {
      feeRecord.status = "Pending";
    }

    await feeRecord.save();

    // 5. Automated Email Notification
    if (feeRecord.status === "Paid" || feeRecord.status === "Partially Paid") {
      const recipientEmail =
        feeRecord.notificationRecipientEmail || feeRecord.student.email; // Fallback to student email

      if (recipientEmail) {
        setImmediate(async () => {
          try {
            await sendFeeReceiptEmail(
              {
                studentName: feeRecord.student.name,
                courseTitle: feeRecord.course.title,
                amount: numericAmount,
                paymentDate: date || Date.now(),
                receiptUrl: transaction.receiptUrl,
                status: feeRecord.status,
              },
              recipientEmail,
            );
          } catch (emailErr) {
            console.error("Automated notification failed:", emailErr);
          }
        });
      }
    }

    res.json({ feeRecord, payment });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees
// @desc    Get all fee records
// @access  Admin
router.get("/", protect, async (req, res) => {
  try {
    const fees = await FeeRecord.find()
      .populate("student", "name email phone")
      .populate("course", "title");

    // Filter out records where student or course might have been deleted (orphaned records)
    const validFees = fees.filter((f) => f.student && f.course);
    res.json(validFees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees/history/:studentId
// @desc    Get full fee history for a student
// @access  Private (Admin or Self)
router.get("/history/:studentId", protect, async (req, res) => {
  try {
    const feeRecords = await FeeRecord.find({ student: req.params.studentId })
      .populate("course", "title")
      .populate("feeStructureId", "title feeType")
      .sort({ createdAt: -1 });

    const payments = await Payment.find({ studentId: req.params.studentId })
      .populate("feeRecordId", "feePeriod")
      .sort({ paymentDate: -1 });

    res.json({
      feeRecords,
      payments,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees/slip/:recordId/:transactionIndex
// @desc    Get/Regenerate a fee slip for a legacy transaction
// @access  Private (Admin or Self)
router.get("/slip/:recordId/:transactionIndex", protect, async (req, res) => {
  try {
    const feeRecord = await FeeRecord.findById(req.params.recordId)
      .populate("student")
      .populate("course");

    if (!feeRecord) {
      return res.status(404).json({ msg: "Fee record not found" });
    }

    const transaction = feeRecord.transactions[req.params.transactionIndex];
    if (!transaction) {
      return res.status(404).json({ msg: "Transaction not found" });
    }

    // Security Check: Ensure requester is Admin or the Student owner
    if (req.user.role !== "admin" && req.user.role !== "superadmin") {
      // If student, check ownership
      if (
        req.user.role === "student" &&
        feeRecord.student._id.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ msg: "Not authorized to access this fee slip" });
      }

      // If parent, permission check
      if (req.user.role === "parent") {
        const parent = await Parent.findById(req.user._id);
        if (
          !parent ||
          !parent.students.some(
            (sId) => sId.toString() === feeRecord.student._id.toString(),
          )
        ) {
          return res
            .status(403)
            .json({ msg: "Not authorized to access this student's slip" });
        }
      }
    }

    // If receipt already exists, return it
    if (transaction.receiptUrl) {
      return res.json({ receiptUrl: transaction.receiptUrl });
    }

    // Otherwise regenerate
    const receiptUrl = await generateReceipt(
      transaction,
      feeRecord.student,
      feeRecord.course,
    );

    transaction.receiptUrl = receiptUrl;
    await feeRecord.save();

    res.json({ receiptUrl });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST api/fees/submit-payment
// @desc    Student or Parent submits a payment for approval
// @access  Private (Student/Parent)
router.post("/submit-payment", protect, async (req, res) => {
  const { feeRecordId, amount, paymentMode, transactionId, notes, proofUrl } =
    req.body;

  try {
    const feeRecord = await FeeRecord.findById(feeRecordId);
    if (!feeRecord) {
      return res.status(404).json({ msg: "Fee record not found" });
    }

    // Determine studentId
    const studentId = feeRecord.student;

    const payment = new Payment({
      feeRecordId,
      studentId,
      amount: Number(amount),
      paymentMode,
      transactionId,
      notes,
      proofUrl,
      status: "pending",
      createdBy: req.user._id,
      creatorModel:
        req.user.role === "student"
          ? "Student"
          : req.user.role === "parent"
            ? "Parent"
            : "User",
    });

    await payment.save();

    // Notify about submission
    const { notify } = require("../utils/notificationService");
    const course = await Course.findById(feeRecord.course);
    notify({
      studentId: studentId,
      title: "Fee Payment Submitted",
      message: `Your payment of PKR ${payment.amount.toLocaleString()} for ${course?.title || "Course"} has been submitted and is pending review.`,
      type: "fee",
    });

    res.json(payment);
  } catch (err) {
    console.error("Payment Submission Error:", err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/fees/pending-payments
// @desc    Get all pending payments for admin review
// @access  Private (Admin)
router.get(
  "/pending-payments",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const payments = await Payment.find({ status: "pending" })
        .populate("studentId", "name email")
        .populate({
          path: "feeRecordId",
          populate: { path: "course", select: "title" },
        })
        .sort({ createdAt: -1 });

      res.json(payments);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

// @route   PUT api/fees/approve-payment/:id
// @desc    Approve a pending payment and update balance
// @access  Private (Admin)
router.put(
  "/approve-payment/:id",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const payment = await Payment.findById(req.params.id);
      if (!payment) return res.status(404).json({ msg: "Payment not found" });
      if (payment.status !== "pending")
        return res.status(400).json({ msg: "Payment already processed" });

      const feeRecord = await FeeRecord.findById(payment.feeRecordId)
        .populate("student")
        .populate("course");

      if (!feeRecord)
        return res.status(404).json({ msg: "Fee record not found" });

      // 1. Update Payment
      payment.status = "approved";
      payment.approvedBy = req.user._id;
      payment.paymentDate = Date.now();

      // 2. Add to FeeRecord transactions
      const transaction = {
        amount: payment.amount,
        date: payment.paymentDate,
        type: payment.paymentMode.includes("Cash")
          ? "Cash"
          : payment.paymentMode.includes("Bank")
            ? "Bank Transfer"
            : "Online",
        transactionId: payment.transactionId,
        remarks: payment.notes || "Online Submission",
      };

      // Generate Receipt
      try {
        const receiptUrl = await generateReceipt(
          transaction,
          feeRecord.student,
          feeRecord.course,
        );
        transaction.receiptUrl = receiptUrl;
        payment.receiptUrl = receiptUrl;
      } catch (pdfErr) {
        console.error("PDF Generation failed:", pdfErr);
      }

      feeRecord.transactions.push(transaction);
      feeRecord.paidAmount += payment.amount;

      // 3. Update Status
      const remaining =
        feeRecord.totalAmount - feeRecord.paidAmount - feeRecord.discount;
      if (remaining <= 0) {
        feeRecord.status = "Paid";
      } else if (feeRecord.paidAmount > 0) {
        feeRecord.status = "Partially Paid";
      }

      await payment.save();
      await feeRecord.save();

      // 4. Unified Notification (Replaces manual email)
      const { notify } = require("../utils/notificationService");
      notify({
        studentId: feeRecord.student._id,
        title: "Fee Payment Approved",
        message: `Your payment of PKR ${payment.amount.toLocaleString()} for ${feeRecord.course.title} has been approved. Status: ${feeRecord.status}.`,
        type: "fee",
      });

      res.json({ payment, feeRecord });
    } catch (err) {
      console.error("Approval Error:", err.message);
      res.status(500).send("Server Error");
    }
  },
);

// @route   PUT api/fees/reject-payment/:id
// @desc    Reject a pending payment
// @access  Private (Admin)
router.put(
  "/reject-payment/:id",
  protect,
  authorize("admin"),
  async (req, res) => {
    const { reason } = req.body;
    try {
      const payment = await Payment.findById(req.params.id);
      if (!payment) return res.status(404).json({ msg: "Payment not found" });

      payment.status = "rejected";
      payment.rejectionReason = reason;
      await payment.save();

      // Notify about rejection
      const { notify } = require("../utils/notificationService");
      const feeRecord = await FeeRecord.findById(payment.feeRecordId).populate(
        "course",
      );
      notify({
        studentId: payment.studentId,
        title: "Fee Payment Rejected",
        message: `Your payment of PKR ${payment.amount.toLocaleString()} for ${feeRecord?.course?.title || "Course"} was rejected. Reason: ${reason || "No reason provided."}`,
        type: "fee",
      });

      res.json(payment);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

module.exports = router;
