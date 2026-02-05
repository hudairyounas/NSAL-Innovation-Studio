const cron = require("node-cron");
const FeeRecord = require("../models/FeeRecord");
const { notify } = require("./notificationService");

/**
 * Initializes daily background jobs.
 */
const initCronJobs = () => {
  // 1. Daily Fee Reminders at 9:00 AM
  cron.schedule("0 9 * * *", async () => {
    console.log("[CRON] Running daily fee reminders...");
    try {
      const pendingFees = await FeeRecord.find({
        status: { $in: ["Pending", "Partially Paid"] },
      }).populate("course");

      for (const record of pendingFees) {
        const balance =
          record.totalAmount - record.paidAmount - record.discount;
        if (balance > 0) {
          await notify({
            studentId: record.student,
            title: "Pending Fee Reminder",
            message: `This is a friendly reminder that you have a pending balance of PKR ${balance.toLocaleString()} for ${record.course?.title || "Course"} (${record.feePeriod}). Please clear it at your earliest convenience.`,
            type: "fee",
          });
        }
      }
      console.log(`[CRON] Sent ${pendingFees.length} fee reminders.`);
    } catch (err) {
      console.error("[CRON] Fee reminder error:", err);
    }
  });

  console.log("[CRON] Daily monitoring system initialized.");
};

module.exports = { initCronJobs };
