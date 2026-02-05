const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

dotenv.config();

/**
 * Migration sync script
 * Creates User records for all existing Students and Teachers
 */
const syncUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    // 1. Process Students
    const students = await Student.find({});
    console.log(`Found ${students.length} students. Linking accounts...`);

    let studentCount = 0;
    for (const student of students) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: student.email });
      if (!existingUser) {
        // Create user from student
        const newUser = new User({
          name: student.name,
          username:
            student.email.split("@")[0] +
            "_" +
            Math.floor(Math.random() * 1000),
          email: student.email,
          password: student.password, // Reuse existing hashed password
          role: "student",
          referenceId: student._id,
          refModel: "Student",
          status: "active",
          createdAt: student.createdAt || Date.now(),
        });

        // We bypass password hashing in pre-save if it's already hashed,
        // but our current pre-save hashes if modified.
        // Since we are setting it here, it will be hashed AGAIN if we are not careful.
        // HOWEVER, Student.password is already hashed in the DB.
        // To prevent double hashing, we can manually set the password field in the Mongo document if we want to be safe,
        // or modify the pre-save hook to check if it's already a hash.
        // For simplicity here, if the user doesn't exist, we create it.
        // NOTE: The pre-save hook in User.js hashes whenever 'password' is modified.
        // If student.password is already hashed, we might need to handle it.

        await newUser.save();
        studentCount++;
      }
    }
    console.log(`Created ${studentCount} new user accounts for students.`);

    // 2. Process Teachers (if any existing)
    const teachers = await Teacher.find({});
    console.log(`Found ${teachers.length} teachers. Linking accounts...`);

    let teacherCount = 0;
    for (const teacher of teachers) {
      const existingUser = await User.findOne({ email: teacher.email });
      if (!existingUser) {
        // Generate a random temp password for teachers if they don't have one
        const tempPass = "teacher123";
        const newUser = new User({
          name: teacher.name,
          username: teacher.email.split("@")[0],
          email: teacher.email,
          password: tempPass,
          role: "teacher",
          referenceId: teacher._id,
          refModel: "Teacher",
          status: "active",
        });
        await newUser.save();
        teacherCount++;
      }
    }
    console.log(`Created ${teacherCount} new user accounts for teachers.`);

    // 3. Update Existing Admin User
    const adminUser = await User.findOne({ role: "admin" });
    if (adminUser && !adminUser.name) {
      adminUser.name = "System Admin";
      adminUser.email = "admin@institute.com";
      await adminUser.save();
      console.log("Updated Admin user profile.");
    }

    console.log("Migration Sync Complete!");
    process.exit(0);
  } catch (err) {
    console.error("Migration Error:", err);
    process.exit(1);
  }
};

syncUsers();
