const crypto = require("crypto");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const path = require("path");
const fs = require("fs");
const uploadConfig = require("../config/uploadConfig");
const { cloudinary } = require("../config/cloudinary");

/**
 * Generates a SHA-256 hash for certificate data to ensure anti-tampering.
 * @param {Object} data - Certificate data to hash.
 * @returns {string} - The generated hash.
 */
const generateCertificateHash = (data) => {
  const dataString = JSON.stringify({
    certificateId: data.certificateId,
    studentId: data.studentId.toString(),
    courseId: data.courseId.toString(),
    issueDate: data.issueDate,
  });
  return crypto.createHash("sha256").update(dataString).digest("hex");
};

/**
 * Generates a PDF certificate with a QR code for verification.
 * @param {Object} certificate - Certificate document from DB.
 * @param {string} verificationUrl - URL for public verification.
 * @returns {Promise<string>} - Path to the generated PDF.
 */
const generatePDF = async (certificate, verificationUrl) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        layout: "landscape",
        margin: 0,
      });

      const uploadsDir = path.join(uploadConfig.getUploadDir(), "certificates");
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const fileName = `certificate_${certificate.certificateId}.pdf`;
      const filePath = path.join(uploadsDir, fileName);
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Background / Border (Simulation of premium design)
      doc.rect(0, 0, doc.page.width, doc.page.height).fill("#f8fafc");
      doc
        .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
        .lineWidth(5)
        .stroke("#1e40af");

      // Header
      doc
        .fillColor("#1e40af")
        .fontSize(40)
        .text("NSAL INNOVATION STUDIO", 0, 80, { align: "center" });
      doc
        .fillColor("#334155")
        .fontSize(20)
        .text("CERTIFICATE OF COMPLETION", 0, 140, { align: "center" });

      // Body
      doc
        .fillColor("#64748b")
        .fontSize(16)
        .text("This is to certify that", 0, 200, { align: "center" });
      doc
        .fillColor("#0f172a")
        .fontSize(32)
        .text(certificate.studentName, 0, 230, { align: "center" });
      doc
        .fillColor("#64748b")
        .fontSize(16)
        .text("has successfully completed the course", 0, 280, {
          align: "center",
        });
      doc
        .fillColor("#1e40af")
        .fontSize(24)
        .text(certificate.courseTitle, 0, 310, { align: "center" });

      // Dates
      const issueDateStr = new Date(certificate.issueDate).toLocaleDateString();
      doc
        .fillColor("#334155")
        .fontSize(14)
        .text(`Issued on: ${issueDateStr}`, 50, 450);
      doc.text(`Certificate ID: ${certificate.certificateId}`, 50, 470);

      // QR Code
      const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl);
      doc.image(qrCodeDataUrl, doc.page.width - 150, 400, { width: 100 });
      doc.fontSize(10).text("Scan to verify", doc.page.width - 150, 510, {
        width: 100,
        align: "center",
      });

      // Verification Text
      doc
        .fillColor("#94a3b8")
        .fontSize(10)
        .text(`Verify at: ${verificationUrl}`, 0, 540, { align: "center" });

      // Security Hash (Subtle)
      doc
        .fillColor("#cbd5e1")
        .fontSize(8)
        .text(`Hash: ${certificate.hash}`, 0, 570, { align: "center" });

      doc.end();

      stream.on("finish", () => {
        // Return the public URL path for the local file
        const publicUrl = `/uploads/certificates/${fileName}`;
        resolve(publicUrl);
      });
      stream.on("error", (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateCertificateHash,
  generatePDF,
};
