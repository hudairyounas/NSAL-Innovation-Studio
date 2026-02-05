const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

// Load backend .env
dotenv.config({ path: path.join(__dirname, "../.env") });

const Student = require("../models/Student");
const Course = require("../models/Course");
const { generateRollNumber } = require("../utils/idGenerator");

const migrate = async () => {
  try {
    console.log("Starting Phase-2 Data Migration...");

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // 1. Map Courses
    const courses = await Course.find();
    const courseMap = {};
    courses.forEach((c) => {
      courseMap[c.title.toLowerCase().trim()] = c._id;
    });
    console.log(`Mapped ${courses.length} courses.`);

    // 2. Fetch Students
    const students = await Student.find();
    console.log(`Processing ${students.length} student records...`);

    let updatedCount = 0;
    let rollNumberCount = 0;

    for (const student of students) {
      let isModified = false;

      // Migrate course string to enrolledCourses array
      if (
        student.course &&
        (!student.enrolledCourses || student.enrolledCourses.length === 0)
      ) {
        const courseTitle = student.course.trim();
        const courseId = courseMap[courseTitle.toLowerCase()];

        if (courseId) {
          student.enrolledCourses = [
            {
              courseId,
              courseTitle,
              status: student.status === "Approved" ? "Enrolled" : "Enrolled", // Default status
              enrollmentDate:
                student.admissionDate || student.createdAt || new Date(),
            },
          ];
          isModified = true;
        } else {
          console.warn(
            `[SKIP] Course not found for student ${student.email}: "${student.course}"`
          );
        }
      }

      // Generate Roll Number for approved students
      if (student.status === "Approved" && !student.rollNumber) {
        student.rollNumber = await generateRollNumber();
        rollNumberCount++;
        isModified = true;
      }

      // Ensure documents object is initialized
      if (!student.documents) {
        student.documents = {
          cnicFront: "",
          cnicBack: "",
          educationalCertificate: "",
          formB: "",
        };
        isModified = true;
      }

      if (isModified) {
        await student.save();
        updatedCount++;
      }
    }

    console.log("Migration completed successfully!");
    console.log(`Total students updated: ${updatedCount}`);
    console.log(`Roll numbers generated: ${rollNumberCount}`);

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
};

migrate();
