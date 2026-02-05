/**
 * API Response Sanitizer Middleware
 * Ensures all API responses are safe for frontend consumption
 */

/**
 * Sanitize a single document by ensuring all expected fields exist
 * @param {Object} doc - Document to sanitize
 * @param {Object} schema - Expected schema with default values
 * @returns {Object} Sanitized document
 */
const sanitizeDocument = (doc, schema = {}) => {
  if (!doc) return null;

  const sanitized = { ...doc };

  // Apply defaults for missing fields
  Object.keys(schema).forEach((key) => {
    if (sanitized[key] === undefined || sanitized[key] === null) {
      sanitized[key] = schema[key];
    }
  });

  return sanitized;
};

/**
 * Sanitize an array of documents
 * @param {Array} docs - Documents array
 * @param {Object} schema - Expected schema
 * @returns {Array} Sanitized documents
 */
const sanitizeArray = (docs, schema = {}) => {
  if (!Array.isArray(docs)) return [];
  return docs.map((doc) => sanitizeDocument(doc, schema));
};

/**
 * Student schema defaults (for reference)
 */
const STUDENT_DEFAULTS = {
  image: "",
  secondaryPhone: "",
  message: "",
  isVerified: false,
  status: "Pending",
  enrollmentStatus: "Active",
  notes: [],
  schemaVersion: 1,
};

/**
 * Course schema defaults
 */
const COURSE_DEFAULTS = {
  image: "",
  prerequisites: [],
  outcomes: [],
  structure: [],
  assessmentRules: "",
  certificateEligibility: "",
  level: "Beginner",
  batchType: "Weekday",
  visibility: true,
  maxStudents: null,
  currentEnrollment: 0,
  instructor: "",
  schemaVersion: 1,
};

/**
 * FeeRecord schema defaults
 */
const FEE_RECORD_DEFAULTS = {
  paidAmount: 0,
  discount: 0,
  status: "Pending",
  installments: [],
  transactions: [],
  lateFee: 0,
  waiverApplied: false,
  waiverReason: "",
  schemaVersion: 1,
};

/**
 * Certificate schema defaults
 */
const CERTIFICATE_DEFAULTS = {
  status: "Issued",
  qrCodeUrl: "",
  pdfUrl: "",
  grade: "",
  verifiedBy: "System",
  schemaVersion: 1,
};

/**
 * Attendance schema defaults
 */
const ATTENDANCE_DEFAULTS = {
  status: "Absent",
  notes: "",
  lateMinutes: 0,
  schemaVersion: 1,
};

module.exports = {
  sanitizeDocument,
  sanitizeArray,
  STUDENT_DEFAULTS,
  COURSE_DEFAULTS,
  FEE_RECORD_DEFAULTS,
  CERTIFICATE_DEFAULTS,
  ATTENDANCE_DEFAULTS,
};
