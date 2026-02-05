const nodemailer = require("nodemailer");

/**
 * Centralized email utility for sending notifications.
 * It uses the existing EMAIL_USER and EMAIL_PASS environment variables.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  try {
    // If credentials are not provided, just log the email content for testing
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log("------------------------------------------");
      console.log(`[DEV MODE] Email to: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Text: ${text}`);
      console.log("------------------------------------------");
      return { success: true, mode: "dev" };
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"NSAL Innovation Studio" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Specifically sends a fee receipt email.
 * @param {Object} data - Contains studentName, courseTitle, amount, paymentDate, receiptUrl
 * @param {String} recipientEmail - The email address to send the receipt to
 */
const sendFeeReceiptEmail = async (data, recipientEmail) => {
  const { studentName, courseTitle, amount, paymentDate, receiptUrl, status } =
    data;

  const subject = `Fee Receipt - ${studentName} - ${courseTitle}`;
  const text = `Dear ${studentName}, your fee of PKR ${amount} for ${courseTitle} has been recorded as ${status} on ${new Date(
    paymentDate
  ).toLocaleDateString()}.`;

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6;">
      <h2 style="color: #1a365d;">Fee Payment Confirmation</h2>
      <p>Dear recipient,</p>
      <p>This is to confirm that a fee payment has been recorded for <strong>${studentName}</strong>.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Student Name</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">${studentName}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Course</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">${courseTitle}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Amount Paid</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">PKR ${amount.toLocaleString()}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Payment Status</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;"><span style="color: #059669; font-weight: bold;">${status}</span></td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold; background: #f8fafc;">Payment Date</td>
          <td style="padding: 10px; border: 1px solid #e2e8f0;">${new Date(
            paymentDate
          ).toLocaleDateString()}</td>
        </tr>
      </table>
      ${
        receiptUrl
          ? `<p>You can download your official receipt here: <a href="${
              receiptUrl.startsWith("http")
                ? receiptUrl
                : (process.env.SERVER_URL || "http://localhost:5000") +
                  (receiptUrl.startsWith("/") ? "" : "/") +
                  receiptUrl
            }" style="color: #2563eb; font-weight: bold;">Download Receipt</a></p>`
          : ""
      }
      <p style="margin-top: 30px; font-size: 12px; color: #64748b;">
        This is an automated notification from NSAL Innovation Studio. Please do not reply to this email.
      </p>
    </div>
  `;

  return await sendEmail({ to: recipientEmail, subject, text, html });
};

module.exports = {
  sendEmail,
  sendFeeReceiptEmail,
};
