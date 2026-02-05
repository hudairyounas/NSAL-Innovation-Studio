const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");
const Student = require("./models/Student");
const Parent = require("./models/Parent");
const Teacher = require("./models/Teacher");

async function cleanupOrphanedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const users = await User.find({ referenceId: { $exists: true } });
    let deletedCount = 0;

    for (const user of users) {
      let refExists = false;
      if (user.refModel === "Student") {
        refExists = await Student.exists({ _id: user.referenceId });
      } else if (user.refModel === "Teacher") {
        refExists = await Teacher.exists({ _id: user.referenceId });
      } else if (user.refModel === "Parent") {
        refExists = await Parent.exists({ _id: user.referenceId });
      } else if (user.role !== "admin") {
        // If no refModel but has referenceId and not admin, it's likely broken
        refExists = false;
      } else {
        continue; // Skip admins or others without clear ref
      }

      if (!refExists) {
        console.log(
          `Deleting Orphaned User: ${user.email} (Role: ${user.role}, RefModel: ${user.refModel})`
        );
        await User.findByIdAndDelete(user._id);
        deletedCount++;
      }
    }

    console.log(`\nCleanup finished. Deleted ${deletedCount} users.`);
    await mongoose.disconnect();
  } catch (err) {
    console.error("Error during cleanup:", err);
  }
}

cleanupOrphanedUsers();
