const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const { storage } = require("../config/cloudinary");
const { protect, authorize } = require("../middleware/auth");

// Init upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 5000000 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// Init upload

// Check File Type
function checkFileType(file, cb) {
  // Allowed ext
  const filetypes = /jpeg|jpg|png|gif|webp/;
  // Check ext
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb("Error: Images Only!");
  }
}

// Get All Courses (Public - Filtered)
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find({
      visibility: true,
      status: "Published",
    });
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Get All Courses (Admin - Protected)
router.get("/admin", protect, authorize("admin"), async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Get Single Course by ID (Public)
router.get("/:id", async (req, res) => {
  try {
    let course;
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      course = await Course.findById(req.params.id);
    } else {
      // Try to find by title if not a valid ObjectId
      course = await Course.findOne({ title: req.params.id });
    }

    if (!course) {
      return res.status(404).json({ msg: "Course not found" });
    }

    // If not published or not visible, only allow admins (if authenticated)
    if (course.status !== "Published" || !course.visibility) {
      return res.status(404).json({ msg: "Course not found" });
    }

    res.json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Add Course (Protected - TODO)
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        title,
        category,
        duration,
        fee,
        description,
        level,
        batchType,
        prerequisites,
        outcomes,
        structure,
        assessmentRules,
        certificateEligibility,
        status,
        visibility,
      } = req.body;

      let imagePath = "";
      if (req.file) {
        imagePath = req.file.path;
      }

      // Parse JSON strings if they come from FormData
      const parsedStructure =
        typeof structure === "string" ? JSON.parse(structure) : structure;
      const parsedPrerequisites =
        typeof prerequisites === "string"
          ? JSON.parse(prerequisites)
          : prerequisites;
      const parsedOutcomes =
        typeof outcomes === "string" ? JSON.parse(outcomes) : outcomes;

      // Basic Validation: At least one module and subtopic
      if (!parsedStructure || parsedStructure.length === 0) {
        return res.status(400).json({ msg: "At least one module is required" });
      }

      for (const module of parsedStructure) {
        if (!module.topics || module.topics.length === 0) {
          return res.status(400).json({
            msg: `Module "${module.title}" must have at least one topic`,
          });
        }
      }

      const newCourse = new Course({
        title,
        category,
        duration,
        fee,
        description,
        image: imagePath,
        level,
        batchType,
        prerequisites: parsedPrerequisites,
        outcomes: parsedOutcomes,
        structure: parsedStructure,
        assessmentRules,
        certificateEligibility,
        status,
        visibility: visibility === "true" || visibility === true,
      });

      const course = await newCourse.save();
      res.json(course);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error: " + err.message);
    }
  },
);

// Update Course (Protected - TODO)
router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("image"),
  async (req, res) => {
    try {
      console.log("=== Course Update Request ===");
      console.log("Course ID:", req.params.id);
      console.log("Request Body:", JSON.stringify(req.body, null, 2));
      console.log("Has File:", !!req.file);

      let course = await Course.findById(req.params.id);
      if (!course) return res.status(404).json({ msg: "Course not found" });

      const updateData = { ...req.body };

      // Remove MongoDB internal fields that should not be updated
      delete updateData._id;
      delete updateData.__v;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      // Convert string "null" to actual null for fields that expect null
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === "null" || updateData[key] === "undefined") {
          updateData[key] = null;
        }
      });

      // Convert string numbers to actual numbers for numeric fields
      const numericFields = [
        "fee",
        "maxStudents",
        "currentEnrollment",
        "schemaVersion",
      ];
      numericFields.forEach((field) => {
        if (updateData[field] !== undefined && updateData[field] !== null) {
          const parsed = Number(updateData[field]);
          if (!isNaN(parsed)) {
            updateData[field] = parsed;
          }
        }
      });

      if (req.file) {
        updateData.image = req.file.path;
      } else if (
        updateData.image === "null" ||
        updateData.image === "undefined" ||
        !updateData.image
      ) {
        // Don't let "null" strings or empty inputs overwrite existing images
        delete updateData.image;
      }

      // Parse JSON strings if they come from FormData
      if (updateData.structure && typeof updateData.structure === "string") {
        try {
          updateData.structure = JSON.parse(updateData.structure);
        } catch (parseErr) {
          console.error("Error parsing structure:", parseErr);
          return res.status(400).json({ msg: "Invalid structure format" });
        }
      }
      if (
        updateData.prerequisites &&
        typeof updateData.prerequisites === "string"
      ) {
        try {
          updateData.prerequisites = JSON.parse(updateData.prerequisites);
        } catch (parseErr) {
          console.error("Error parsing prerequisites:", parseErr);
          return res.status(400).json({ msg: "Invalid prerequisites format" });
        }
      }
      if (updateData.outcomes && typeof updateData.outcomes === "string") {
        try {
          updateData.outcomes = JSON.parse(updateData.outcomes);
        } catch (parseErr) {
          console.error("Error parsing outcomes:", parseErr);
          return res.status(400).json({ msg: "Invalid outcomes format" });
        }
      }
      if (updateData.visibility !== undefined) {
        updateData.visibility =
          updateData.visibility === "true" || updateData.visibility === true;
      }

      // Validate status field if provided
      if (
        updateData.status &&
        !["Draft", "Published"].includes(updateData.status)
      ) {
        console.error("Invalid status value:", updateData.status);
        return res
          .status(400)
          .json({ msg: "Status must be 'Draft' or 'Published'" });
      }

      // Prevent atomic update error by ensuring updateData is not empty/undefined
      if (Object.keys(updateData).length === 0) {
        return res.json(course);
      }

      console.log("Update Data:", JSON.stringify(updateData, null, 2));

      course = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: updateData },
        { new: true },
      );

      console.log("Course updated successfully:", course._id);
      res.json(course);
    } catch (err) {
      console.error("=== ERROR UPDATING COURSE ===");
      console.error("Error Message:", err.message);
      console.error("Error Stack:", err.stack);
      console.error("Error Name:", err.name);
      res.status(500).send("Server Error: " + err.message);
    }
  },
);

// Delete Course (Protected - TODO)
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: "Course not found" });

    await Course.findByIdAndDelete(req.params.id);
    res.json({ msg: "Course removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
