import axios from "axios";

// Create an axios instance with default config
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Add a request interceptor to attach the auth token
api.interceptors.request.use(
  (config) => {
    // Use the unified token key
    const token = localStorage.getItem("token");

    // Support both old and new token keys for a smooth transition
    const legacyToken =
      localStorage.getItem("adminToken") ||
      localStorage.getItem("studentToken");

    const finalToken = token || legacyToken;

    if (finalToken) {
      // Set both x-auth-token (for older routes) and Authorization header (standard)
      config.headers["x-auth-token"] = finalToken;
      config.headers["Authorization"] = `Bearer ${finalToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
