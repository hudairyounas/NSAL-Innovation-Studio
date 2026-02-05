const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const uploadConfig = require("../config/uploadConfig");

const generateReceipt = async (paymentData, student, course) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 50 });

      const receiptsDir = path.join(uploadConfig.getUploadDir(), "receipts");
      if (!fs.existsSync(receiptsDir)) {
        fs.mkdirSync(receiptsDir, { recursive: true });
      }

      const fileName = `receipt_${Date.now()}.pdf`;
      const filePath = path.join(receiptsDir, fileName);
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // --- Professional Styling ---
      const primaryColor = "#1a365d"; // Dark blue
      const secondaryColor = "#718096"; // Slate gray

      // Header Border
      doc.rect(0, 0, 595, 100).fill("#f8fafc");

      // Logo/Title
      doc
        .fillColor(primaryColor)
        .fontSize(24)
        .font("Helvetica-Bold")
        .text("NASL INNOVATION STUDIO", 50, 40);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor(secondaryColor)
        .text("Advance Agentic Coding & Technology Institute", 50, 70);

      // Receipt Title
      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .fillColor(primaryColor)
        .text("OFFICIAL FEE SLIP", 400, 45, { align: "right" });

      doc.moveDown(4);

      // Horizontal line
      doc.moveTo(50, 110).lineTo(545, 110).strokeColor("#e2e8f0").stroke();

      // Details Grid
      const col1 = 50;
      const col2 = 300;
      let currentY = 130;

      // Student Info
      doc
        .fontSize(10)
        .fillColor(secondaryColor)
        .text("BILL TO:", col1, currentY);
      doc
        .fontSize(12)
        .fillColor("#2d3748")
        .font("Helvetica-Bold")
        .text(student.name, col1, currentY + 15);
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Roll No: ${student.rollNumber || "N/A"}`, col1, currentY + 32);
      doc.text(`Email: ${student.email}`, col1, currentY + 47);

      // Receipt Meta
      doc
        .fontSize(10)
        .fillColor(secondaryColor)
        .text("RECEIPT DETAILS:", col2, currentY);
      doc
        .fontSize(10)
        .fillColor("#2d3748")
        .font("Helvetica-Bold")
        .text(
          `Receipt No: REC-${Date.now().toString().slice(-6)}`,
          col2,
          currentY + 15
        );
      doc
        .fontSize(10)
        .font("Helvetica")
        .text(
          `Date: ${new Date(paymentData.date).toLocaleDateString()}`,
          col2,
          currentY + 32
        );
      doc.text(`Status: PAID`, col2, currentY + 47);

      doc.moveDown(5);
      currentY = doc.y;

      // Table Header
      doc.rect(col1, currentY, 495, 25).fill(primaryColor);
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(10);
      doc.text("DESCRIPTION", col1 + 10, currentY + 8);
      doc.text("PERIOD", col1 + 250, currentY + 8);
      doc.text("AMOUNT", col1 + 400, currentY + 8, {
        width: 85,
        align: "right",
      });

      currentY += 35;

      // Table Body
      doc.fillColor("#2d3748").font("Helvetica").fontSize(11);
      doc.text(`${course.title} - Tuition Fee`, col1 + 10, currentY);
      doc.text(
        paymentData.remarks || "Standard Installment",
        col1 + 250,
        currentY
      );
      doc
        .font("Helvetica-Bold")
        .text(
          `PKR ${paymentData.amount.toLocaleString()}`,
          col1 + 400,
          currentY,
          { width: 85, align: "right" }
        );

      doc
        .moveTo(col1, currentY + 20)
        .lineTo(545, currentY + 20)
        .strokeColor("#edf2f7")
        .stroke();

      // Total Section
      currentY += 50;
      doc.rect(350, currentY, 195, 40).fill("#f8fafc");
      doc
        .fillColor(primaryColor)
        .font("Helvetica-Bold")
        .fontSize(12)
        .text("TOTAL PAID", 360, currentY + 14);
      doc
        .fontSize(14)
        .text(
          `PKR ${paymentData.amount.toLocaleString()}`,
          400,
          currentY + 13,
          { width: 135, align: "right" }
        );

      // Signatures
      currentY += 150;
      doc
        .moveTo(50, currentY)
        .lineTo(200, currentY)
        .strokeColor("#cbd5e0")
        .stroke();
      doc
        .moveTo(400, currentY)
        .lineTo(545, currentY)
        .strokeColor("#cbd5e0")
        .stroke();

      doc.fontSize(10).fillColor(secondaryColor).font("Helvetica");
      doc.text("Student Signature", 50, currentY + 10, {
        width: 150,
        align: "center",
      });
      doc.text("Authorized Signature", 400, currentY + 10, {
        width: 145,
        align: "center",
      });

      // Footer
      doc
        .fontSize(8)
        .fillColor(secondaryColor)
        .text(
          "This is a computer generated receipt and does not require a physical stamp.",
          50,
          780,
          { align: "center" }
        );
      doc
        .font("Helvetica-Bold")
        .text("NASL INNOVATION STUDIO | nasl.com", 50, 792, {
          align: "center",
        });

      stream.on("finish", () => {
        resolve(`/uploads/receipts/${fileName}`);
      });

      stream.on("error", (err) => {
        reject(err);
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateReceipt;
