const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const dotenv = require("dotenv");

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "nsal-innovation-studio", // Folder name in Cloudinary
    allowed_formats: [
      "jpg",
      "png",
      "jpeg",
      "webp",
      "pdf",
      "docx",
      "doc",
      "zip",
    ],
    resource_type: "auto",
    transformation: [{ width: 1000, height: 1000, crop: "limit" }], // Optional resizing
  },
});

module.exports = {
  cloudinary,
  storage,
};
