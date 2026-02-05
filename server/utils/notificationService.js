const Notification = require("../models/Notification");
const Student = require("../models/Student");
const Parent = require("../models/Parent");
const { sendEmail } = require("./emailUtils");

/**
 * Dispatches notifications based on student preferences.
 * @param {Object} params
 * @param {String} params.studentId - ID of the student
 * @param {String} params.title - Notification title
 * @param {String} params.message - Notification message body
 * @param {String} params.type - Category (attendance, fee, class, general)
 * @param {Object} params.emailData - Optional data for email (subject, html)
 */
const notify = async ({
  studentId,
  title,
  message,
  type = "general",
  emailData = {},
}) => {
  try {
    const student = await Student.findById(studentId).populate("guardianId");
    if (!student)
      return console.error("Notification failed: Student not found");

    const preference =
      student.notificationPreference || "Both Student & Parent";
    const recipients = [];

    // 1. Determine recipients
    if (
      preference === "Student only" ||
      preference === "Both Student & Parent"
    ) {
      recipients.push({
        id: student._id,
        role: "Student",
        email: student.email,
        name: student.name,
      });
    }

    if (
      preference === "Parent only" ||
      preference === "Both Student & Parent"
    ) {
      if (student.guardianId) {
        recipients.push({
          id: student.guardianId._id,
          role: "Parent",
          email: student.guardianId.email,
          name: student.guardianId.name,
        });
      } else if (recipients.length === 0) {
        // Fallback to student if parent email is requested but missing
        recipients.push({
          id: student._id,
          role: "Student",
          email: student.email,
          name: student.name,
        });
      }
    }

    // 2. Save in-app notifications
    const notificationDocs = recipients.map((r) => ({
      userId: r.id,
      role: r.role,
      title,
      message,
      type,
    }));
    await Notification.insertMany(notificationDocs);

    // 3. Send Emails
    const emailPromises = recipients.map((r) => {
      const subject = emailData.subject || `${title} - NSAL Innovation Studio`;
      const html =
        emailData.html ||
        `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #1e40af;">${title}</h2>
          <p>Dear ${r.name},</p>
          <p>${message}</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated notification from NSAL Innovation Studio.</p>
        </div>
      `;
      return sendEmail({ to: r.email, subject, text: message, html });
    });

    await Promise.all(emailPromises);
  } catch (err) {
    console.error("Error in notification service:", err);
  }
};

/**
 * Generic notification for a single user (Teacher, Admin, etc.)
 * @param {Object} params
 */
const notifyUser = async ({
  userId,
  role,
  email,
  name,
  title,
  message,
  type = "general",
  emailData = {},
}) => {
  try {
    // 1. Save in-app notification
    await Notification.create({
      userId,
      role,
      title,
      message,
      type,
    });

    // 2. Send Email
    if (email) {
      const subject = emailData.subject || `${title} - NSAL Innovation Studio`;
      const html =
        emailData.html ||
        `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #1e40af;">${title}</h2>
          <p>Dear ${name || "User"},</p>
          <p>${message}</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated notification from NSAL Innovation Studio.</p>
        </div>
      `;
      await sendEmail({ to: email, subject, text: message, html });
    }
  } catch (err) {
    console.error("Error in notifyUser service:", err);
  }
};

module.exports = { notify, notifyUser };
