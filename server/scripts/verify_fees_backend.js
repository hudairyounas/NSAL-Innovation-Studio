const mongoose = require("mongoose");
const FeeRecord = require("../models/FeeRecord");
const Student = require("../models/Student");
const Course = require("../models/Course");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

const API_URL = "http://localhost:5000/api";

(async () => {
  try {
    console.log("Connecting to DB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("DB Connected");

    // 0. Login as Admin to get Token
    console.log("\n--- Logging in as Admin ---");
    let loginRes = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "password123" }),
    });

    // If login fails, try to register (idempotent setup)
    if (!loginRes.ok) {
      console.log("Login failed, attempting to register admin...");
      const regRes = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "password123" }),
      });
      const regData = await regRes.json();
      if (!regRes.ok && !regData.token) {
        // If register also fails (maybe user exists but password diff?), just try to proceed or fail hard
        // but typically setup_test_data ensures user exists.
        // If user exists but login failed, maybe wrong password?
        console.error("❌ Admin Login/Register Failed:", regData);
        process.exit(1);
      }
      // If register success, we get token
      if (regData.token) {
        // Use this token
        // We need to mock the loginData structure
        loginRes = { ok: true, json: async () => regData };
      }
    }

    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log("✅ Admin Logged in (Token received)");

    const headers = {
      "Content-Type": "application/json",
      "x-auth-token": token,
    };

    // 1. Get a Student and a Course
    const student = await Student.findOne();
    const course = await Course.findOne();

    if (!student || !course) {
      console.error("❌ Need at least one student and one course in DB");
      process.exit(1);
    }

    console.log(`Using Student: ${student.name} (${student._id})`);
    console.log(`Using Course: ${course.title} (${course._id})`);

    // 2. Create Fee Record
    console.log("\n--- Creating Fee Record ---");
    // Initial fee creation might fail if exists, handle 400
    const createRes = await fetch(`${API_URL}/fees/create`, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        studentId: student._id,
        courseId: course._id,
        totalAmount: 50000,
        discount: 0,
        installments: [
          {
            dueDate: new Date(Date.now() + 86400000).toISOString(),
            amount: 25000,
          },
          {
            dueDate: new Date(Date.now() + 86400000 * 30).toISOString(),
            amount: 25000,
          },
        ],
      }),
    });

    const feeData = await createRes.json();
    if (
      createRes.status === 400 &&
      feeData.msg &&
      feeData.msg.includes("already exists")
    ) {
      console.log(
        "ℹ️ Fee Record already exists, proceeding using existing data."
      );
    } else if (!createRes.ok) {
      console.error("❌ Create Failed:", feeData);
      process.exit(1);
    } else {
      console.log("✅ Fee Record Created:", feeData._id);
    }

    // 3. Make Payment
    console.log("\n--- Making Payment ---");
    const payRes = await fetch(`${API_URL}/fees/pay`, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        studentId: student._id,
        courseId: course._id,
        amount: 500, // Small amount to not fully pay it off if re-running
        type: "Cash",
        remarks: "Verified Payment Script",
        installmentIndex: 0,
      }),
    });

    const payData = await payRes.json();
    if (!payRes.ok) {
      console.error("❌ Payment Failed:", payData);
    } else {
      console.log("✅ Payment Success!");
      console.log("Paid Amount:", payData.paidAmount);
      console.log("Status:", payData.status);

      // Check receipt
      if (payData.transactions && payData.transactions.length > 0) {
        const lastTx = payData.transactions[payData.transactions.length - 1];
        console.log("Receipt URL:", lastTx.receiptUrl);
      }
    }

    // 4. Check Stats
    console.log("\n--- Checking Stats ---");
    const statsRes = await fetch(`${API_URL}/fees/stats`, { headers: headers });
    const statsData = await statsRes.json();
    console.log("Stats:", statsData);

    process.exit(0);
  } catch (err) {
    console.error("Script Error:", err);
    process.exit(1);
  }
})();
