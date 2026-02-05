const path = require("path");

// Upload configuration for different environments
const uploadConfig = {
  // For cPanel: Use absolute path or path relative to public_html
  // During deployment, set UPLOAD_DIR environment variable
  getUploadDir: () => {
    // In production (cPanel), this should point to public_html/uploads
    // In development, use ./uploads
    return process.env.UPLOAD_DIR || path.join(__dirname, "../uploads");
  },

  // Get the public URL path for uploaded files
  getPublicPath: (filename) => {
    // This is the URL path that browsers will use
    // In production, this will be https://vellumscents.com/uploads/filename
    return `/uploads/${filename}`;
  },
};

module.exports = uploadConfig;
