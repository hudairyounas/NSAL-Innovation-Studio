const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");
const Student = require("./models/Student");
const Parent = require("./models/Parent");
const Teacher = require("./models/Teacher");
const FeeRecord = require("./models/FeeRecord");

async function checkCounts() {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI not found in .env");
      return;
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const [userCount, studentCount, teacherCount, parentCount, feeCount] =
      await Promise.all([
        User.countDocuments(),
        Student.countDocuments(),
        Teacher.countDocuments(),
        Parent.countDocuments(),
        FeeRecord.countDocuments(),
      ]);

    console.log("--- Database Counts ---");
    console.log(`Total Users: ${userCount}`);
    console.log(`Students: ${studentCount}`);
    console.log(`Teachers: ${teacherCount}`);
    console.log(`Parents: ${parentCount}`);
    console.log(`Fee Records: ${feeCount}`);

    console.log("\n--- Role-based User Counts ---");
    const roles = ["admin", "student", "teacher", "parent"];
    for (const role of roles) {
      const count = await User.countDocuments({ role });
      console.log(`${role}: ${count}`);
    }

    console.log(
      "\n--- Checking for Orphaned Users (User has referenceId but referenced object missing) ---"
    );
    const users = await User.find({ referenceId: { $exists: true } });
    let orphanedCount = 0;
    for (const user of users) {
      let refExists = false;
      if (user.refModel === "Student") {
        refExists = await Student.exists({ _id: user.referenceId });
      } else if (user.refModel === "Teacher") {
        refExists = await Teacher.exists({ _id: user.referenceId });
      } else if (user.refModel === "Parent") {
        refExists = await Parent.exists({ _id: user.referenceId });
      } else {
        // If no refModel but has referenceId, it might be an old record
        console.log(`User ${user.email} has referenceId but no refModel`);
        continue;
      }

      if (!refExists) {
        console.log(
          `Orphaned User: ${user.email} (Role: ${user.role}, RefID: ${user.referenceId}, RefModel: ${user.refModel})`
        );
        orphanedCount++;
      }
    }
    console.log(`Total Orphaned Users: ${orphanedCount}`);

    await mongoose.disconnect();
  } catch (err) {
    console.error("Error:", err);
  }
}

checkCounts();
