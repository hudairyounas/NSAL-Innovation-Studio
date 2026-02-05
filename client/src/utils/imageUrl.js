// Helper function to get the full image URL
// Handles various path formats from database and constructs correct production URLs

const getImageUrl = (imagePath) => {
  const CLOUD_NAME = "djmtouh3u";
  const FOLDER = "nsal-innovation-studio";
  const PLACEHOLDER =
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop";

  if (!imagePath) {
    return PLACEHOLDER;
  }

  // If it's already a full URL (Cloudinary or otherwise), return it
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // If it's a legacy local path, attempt to map it to Cloudinary
  if (imagePath.includes("uploads/")) {
    const filename = imagePath.split(/[\\/]/).pop();
    // Assuming images were migrated to the same Cloudinary folder
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${FOLDER}/${filename}`;
  }

  // If it's just a filename or ID, try Cloudinary
  if (!imagePath.includes("/") && !imagePath.includes(".")) {
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${FOLDER}/${imagePath}`;
  }

  // Final fallback
  return imagePath || PLACEHOLDER;
};

export default getImageUrl;
