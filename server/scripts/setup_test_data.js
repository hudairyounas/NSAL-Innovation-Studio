const mongoose = require("mongoose");
const User = require("../models/User");
const Student = require("../models/Student");
const Course = require("../models/Course");
const FeeRecord = require("../models/FeeRecord");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected");

    // 1. Create/Reset Admin
    const adminUsername = "admin";
    const adminPassword = "password123";

    let admin = await User.findOne({ username: adminUsername });
    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      admin = new User({ username: adminUsername, password: hashedPassword }); // User model might assume pre-save hash, checking...
      // Checking auth.js register:
      // user = new User({ username, password }); await user.save();
      // User schema likely has pre-save hash.
      // Let's use the register logic or just save plain if schema handles it.
      // Wait, auth.js implementation I viewed earlier:
      // user = new User({ username, password });
      // await user.save();
      // So if I use new User(), the schema pre-save should hash it.
      // Let's trust the schema.
      admin = new User({ username: adminUsername, password: adminPassword });
      await admin.save();
      console.log(`✅ Admin created: ${adminUsername} / ${adminPassword}`);
    } else {
      console.log(
        `ℹ️ Admin already exists: ${adminUsername} / ${adminPassword}`
      );
    }

    // 2. Create Course
    let course = await Course.findOne({ title: "MERN Stack Mastery" });
    if (!course) {
      course = await Course.create({
        title: "MERN Stack Mastery",
        category: "Development",
        description: "Full stack development",
        duration: "6 Months",
        fee: 50000,
        level: "Beginner",
        structure: [
          {
            title: "Intro",
            topics: [{ title: "Setup", subtopics: ["Node", "React"] }],
          },
        ],
      });
      console.log("✅ Course created");
    } else {
      console.log("ℹ️ Course exists");
    }

    // 3. Create Student
    const studentEmail = "student@test.com";
    const studentPass = "password123";
    let student = await Student.findOne({ email: studentEmail });

    if (!student) {
      student = new Student({
        name: "Test Student",
        fatherName: "Test Father",
        email: studentEmail,
        password: studentPass, // Schema hashes this
        gender: "Male",
        dob: new Date("2000-01-01"),
        phone: "0300-1234567",
        cnic: "12345-1234567-1",
        qualification: "BSCS",
        lastInstitute: "ABC",
        course: course.title,
        permanentAddress: "City",
        currentAddress: "City",
        status: "Approved",
        isVerified: true,
      });
      await student.save();
      console.log(`✅ Student created: ${studentEmail} / ${studentPass}`);
    } else {
      console.log(`ℹ️ Student exists: ${studentEmail}`);
    }

    // 4. Create Fee Record
    let feeRecord = await FeeRecord.findOne({
      student: student._id,
      course: course._id,
    });
    if (!feeRecord) {
      await FeeRecord.create({
        student: student._id,
        course: course._id,
        totalAmount: course.fee,
        paidAmount: 0,
        status: "Pending",
        installments: [
          { dueDate: new Date(), amount: 25000, status: "Pending" },
        ],
      });
      console.log("✅ Fee Record created");
    } else {
      console.log("ℹ️ Fee Record exists");
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
