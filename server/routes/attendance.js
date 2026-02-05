const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Course = require("../models/Course");
const { Parser } = require("json2csv");
const { protect, authorize } = require("../middleware/auth");

// @route   POST /api/attendance/mark
// @desc    Mark attendance for students (Admin/Teacher)
// @access  Private (TODO: Add Auth Middleware)
router.post(
  "/mark",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    const { courseId, date, attendanceData } = req.body;
    console.log("Marking Attendance:", {
      courseId,
      date,
      records: attendanceData?.length,
    });

    try {
      const dateObj = new Date(date);
      dateObj.setHours(0, 0, 0, 0);

      const bulkOps = attendanceData.map((record) => {
        return {
          updateOne: {
            filter: {
              studentId: record.studentId,
              courseId: courseId,
              date: dateObj,
            },
            update: {
              $set: {
                status: record.status,
                updatedAt: new Date(),
              },
            },
            upsert: true,
          },
        };
      });

      const result = await Attendance.bulkWrite(bulkOps);
      console.log("BulkWrite Result:", result);

      // Send Notifications in background
      const course = await Course.findById(courseId);
      const courseTitle = course ? course.title : "Course";

      attendanceData.forEach((record) => {
        const { notify } = require("../utils/notificationService");
        notify({
          studentId: record.studentId,
          title: `Attendance Marked: ${record.status}`,
          message: `Your attendance for ${courseTitle} on ${new Date(date).toLocaleDateString()} has been marked as ${record.status}.`,
          type: "attendance",
        });
      });

      res.json({ msg: "Attendance marked successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

// @route   GET /api/attendance/course/:courseId/date/:date
// @desc    Get attendance for a specific course and date
// @access  Private
router.get(
  "/course/:courseId/date/:date",
  protect,
  authorize("admin", "teacher"),
  async (req, res) => {
    try {
      const date = new Date(req.params.date);
      date.setHours(0, 0, 0, 0);

      const attendance = await Attendance.find({
        courseId: req.params.courseId,
        date: date,
      }).populate("studentId", "name email");

      res.json(attendance);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

// @route   GET /api/attendance/student/:studentId
// @desc    Get attendance history for a student
// @access  Private
router.get(
  "/student/:studentId",
  protect,
  authorize("admin", "teacher", "student"),
  async (req, res) => {
    try {
      const attendance = await Attendance.find({
        studentId: req.params.studentId,
      })
        .populate("courseId", "title")
        .sort({ date: -1 });
      res.json(attendance);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
  },
);

// @route   GET /api/attendance/analytics
// @desc    Get attendance analytics (Admin)
// @access  Private
router.get("/analytics", protect, authorize("admin"), async (req, res) => {
  try {
    // 1. Overall Attendance Percentage (Present vs Total)
    const totalRecords = await Attendance.countDocuments();
    const presentRecords = await Attendance.countDocuments({
      status: "Present",
    });
    const overallPercentage =
      totalRecords === 0 ? 0 : (presentRecords / totalRecords) * 100;

    // 2. Daily Attendance Trends (Last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyStats = await Attendance.aggregate([
      { $match: { date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // 3. Course-wise Attendance (Present %)
    const courseStats = await Attendance.aggregate([
      {
        $group: {
          _id: "$courseId",
          present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: "$course" },
      {
        $project: {
          courseName: "$course.title",
          percentage: { $multiply: [{ $divide: ["$present", "$total"] }, 100] },
        },
      },
    ]);

    res.json({
      overall: {
        present: presentRecords,
        total: totalRecords,
        percentage: overallPercentage.toFixed(1),
      },
      daily: dailyStats,
      course: courseStats,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/attendance/report/csv
// @desc    Export attendance report as CSV
// @access  Private
router.get("/report/csv", protect, authorize("admin"), async (req, res) => {
  try {
    // Fetch all attendance data populated (Limit or filter as needed in real app)
    const attendance = await Attendance.find()
      .populate("studentId", "name email")
      .populate("courseId", "title")
      .sort({ date: -1 });

    const fields = [
      {
        label: "Date",
        value: (row) => new Date(row.date).toLocaleDateString(),
      },
      { label: "Student Name", value: "studentId.name" },
      { label: "Email", value: "studentId.email" },
      { label: "Course", value: "courseId.title" },
      { label: "Status", value: "status" },
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(attendance);

    res.header("Content-Type", "text/csv");
    res.attachment("attendance_report.csv");
    return res.send(csv);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
