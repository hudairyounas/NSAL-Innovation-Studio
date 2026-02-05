const multer = require("multer");
const { storage } = require("../config/cloudinary");

/**
 * Common upload middleware using Cloudinary storage.
 * Default configuration allows images (jpg, png, jpeg, webp).
 * For assignments, we might need to broaden this or create specific instances.
 */
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// If we need a version for documents (assignments/submissions)
// we would normally define another storage object in config/cloudinary.js
// but for now, we'll use the default which is optimized for images.
// NOTE: Ensure your Cloudinary settings in config/cloudinary.js allow non-image formats if needed.

module.exports = upload;
