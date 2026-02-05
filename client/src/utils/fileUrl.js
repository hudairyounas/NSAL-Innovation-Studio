// Helper function to get the full URL for files (PDFs, etc.) hosted on the backend
// Handles various path formats and ensures they point to the correct backend origin

const getFileUrl = (filePath) => {
  if (!filePath) return "";

  // If it's already a full URL, return it
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }

  // Get backend base URL from environment or default to localhost:5000
  // Note: we remove /api if it's included in the VITE_API_URL
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const backendOrigin = apiUrl.replace(/\/api$/, "");

  // Ensure filePath starts with a /
  const normalizedPath = filePath.startsWith("/") ? filePath : `/${filePath}`;

  return `${backendOrigin}${normalizedPath}`;
};

export { getFileUrl };
