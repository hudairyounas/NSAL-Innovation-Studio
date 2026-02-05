const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

dotenv.config();

const { initCronJobs } = require("./utils/cronJobs");
initCronJobs();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());

// Global Rate Limiting - Protect against abuse
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});
if (process.env.NODE_ENV === "production") {
  app.use(globalLimiter);
}

// CORS
app.use(cors());

// Body Parser
app.use(express.json());

const uploadConfig = require("./config/uploadConfig");

// Serve static files from uploads directory
app.use("/uploads", express.static(uploadConfig.getUploadDir()));

// Database Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/students", require("./routes/students"));
app.use("/api/courses", require("./routes/courses"));
app.use("/api/certificates", require("./routes/certificates"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/fees", require("./routes/fees"));
app.use("/api/teachers", require("./routes/teachers"));
app.use("/api/parents", require("./routes/parents"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/online-lectures", require("./routes/lectures"));
app.use("/api/live-classes", require("./routes/liveClasses"));
app.use("/api/online-assignments", require("./routes/assignments"));
app.use("/api/online-questions", require("./routes/questions"));
// app.use('/api/contact', require('./routes/contact'));

app.get("/", (req, res) => {
  res.send("NSAL Innovation Studio API is running");
});

// 404 Handler - Must be after all routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    msg: "Route not found",
  });
});

// Global Error Handler - Must be last
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);

  res.status(err.status || 500).json({
    success: false,
    msg: err.message || "Internal server error",
    // Only expose error details in development
    ...(process.env.NODE_ENV === "development" && {
      error: err.message,
      stack: err.stack,
    }),
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
