const Student = require("../models/Student");

/**
 * Generates a unique roll number for a student.
 * Format: NSAL-YY-XXXX (e.g., NSAL-26-0001)
 * @returns {Promise<string>}
 */
const generateRollNumber = async () => {
  const currentYear = new Date().getFullYear().toString().slice(-2);
  const prefix = `NSAL-${currentYear}-`;

  try {
    // Find the student with the highest roll number for the current year
    const lastStudent = await Student.findOne({
      rollNumber: new RegExp(`^${prefix}`),
    })
      .sort({ rollNumber: -1 })
      .select("rollNumber");

    let nextNumber = 1;
    if (lastStudent && lastStudent.rollNumber) {
      const lastSequence = parseInt(lastStudent.rollNumber.split("-")[2]);
      nextNumber = lastSequence + 1;
    }

    // Pad with zeros to 4 digits
    const paddedNumber = nextNumber.toString().padStart(4, "0");
    return `${prefix}${paddedNumber}`;
  } catch (error) {
    console.error("Error generating roll number:", error);
    throw error;
  }
};

module.exports = { generateRollNumber };
