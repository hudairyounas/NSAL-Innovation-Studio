const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

// @route   POST api/upload
// @desc    Upload an image to Cloudinary and return the URL
// @access  Private (Authenticated users)
router.post("/", protect, upload.single("image"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: "No file uploaded" });
    }
    // With multer-storage-cloudinary, the path is the Cloudinary URL
    res.json({ url: req.file.path });
  } catch (err) {
    console.error("Upload Error:", err);
    res.status(500).json({ msg: "Server Error during upload" });
  }
});

module.exports = router;
