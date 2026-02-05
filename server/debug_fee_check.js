const mongoose = require("mongoose");
require("dotenv").config();

const FeeRecord = require("./models/FeeRecord");
const Student = require("./models/Student");
const Course = require("./models/Course");

const checkFees = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    const email = "hudairyounas@gmail.com";
    const student = await Student.findOne({ email });

    if (!student) {
      console.log("Student not found:", email);
      return;
    }

    console.log(`Student Found: ${student.name} (${student._id})`);
    console.log(`Status: ${student.status}`);
    console.log(`Course: ${student.course}`);

    const fees = await FeeRecord.find({ student: student._id });
    console.log(`Fee Records Found: ${fees.length}`);

    if (fees.length > 0) {
      console.log(JSON.stringify(fees, null, 2));
    } else {
      // Attempt to find course to see if we can create one
      const course = await Course.findOne({ title: student.course });
      console.log("Course details:", course);
    }

    mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
};

checkFees();
