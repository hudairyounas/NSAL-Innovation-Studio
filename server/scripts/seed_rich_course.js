const fs = require("node:fs");
const path = require("node:path");

const API_URL = "http://localhost:5000/api/courses";
// Using the verified image path
const TEST_IMAGE_PATH =
  "C:/Users/Hudair Younis/.gemini/antigravity/brain/169f3607-8fae-4ed5-a698-f79ff25ffcc5/uploaded_image_1766400691436.png";

(async () => {
  try {
    console.log("Checking file:", TEST_IMAGE_PATH);
    if (!fs.existsSync(TEST_IMAGE_PATH)) {
      console.error("❌ Error: Test image file does not exist at path.");
      process.exit(1);
    }

    const buffer = fs.readFileSync(TEST_IMAGE_PATH);
    const blob = new Blob([buffer], { type: "image/png" });

    const form = new FormData();
    form.append(
      "title",
      "Advanced MERN Stack Development " + new Date().getFullYear()
    );
    form.append("category", "Web Development");
    form.append(
      "description",
      "Master the MERN stack (MongoDB, Express, React, Node.js) in this comprehensive bootcamp. Learn to build full-stack web applications from scratch, including authentication, payment integration, and deployment. This course is designed for beginners and intermediate developers looking to level up their skills."
    );
    form.append("duration", "6 Months");
    form.append("fee", "50000");
    form.append("level", "Advanced");
    form.append("batchType", "Weekend");
    form.append("status", "Published");
    form.append("visibility", "true");
    form.append(
      "certificateEligibility",
      "75% Attendance & Project Completion"
    );
    form.append(
      "assessmentRules",
      "Weekly Quizzes, Mid-term Exam, Final Capstone Project"
    );

    form.append(
      "prerequisites",
      JSON.stringify([
        "Basic HTML/CSS knowledge",
        "Understanding of JavaScript ES6+",
        "Basic Git usage",
        "A laptop with 8GB+ RAM",
      ])
    );

    form.append(
      "outcomes",
      JSON.stringify([
        "Build robust RESTful APIs with Node.js & Express",
        "Create dynamic, responsive frontends with React",
        "Manage databases with MongoDB & Mongoose",
        "Implement secure Authentication & Authorization",
        "Deploy applications to cloud platforms (Vercel/Heroku)",
      ])
    );

    const structure = [
      {
        title: "Module 1: Foundations & Frontend",
        topics: [
          {
            title: "Modern JavaScript (ES6+)",
            subtopics: [
              "Arrow Functions",
              "Destructuring",
              "Promises/Async Await",
            ],
          },
          {
            title: "React Essentials",
            subtopics: [
              "Components",
              "Props & State",
              "Hooks (useState, useEffect)",
            ],
          },
          {
            title: "Tailwind CSS",
            subtopics: [
              "Utility-first workflow",
              "Responsive Design",
              "Custom Config",
            ],
          },
        ],
      },
      {
        title: "Module 2: Backend Development",
        topics: [
          {
            title: "Node.js Internals",
            subtopics: ["Event Loop", "Modules", "File System"],
          },
          {
            title: "Express.js Framework",
            subtopics: ["Routing", "Middleware", "Error Handling"],
          },
          {
            title: "REST API Design",
            subtopics: ["HTTP Methods", "Status Codes", "API Best Practices"],
          },
        ],
      },
      {
        title: "Module 3: Database & Security",
        topics: [
          {
            title: "MongoDB & Mongoose",
            subtopics: ["Schemas", "Models", "Aggregation Pipeline"],
          },
          {
            title: "Authentication",
            subtopics: ["JWT", "Bcrypt", "Cookies vs LocalStorage"],
          },
        ],
      },
      {
        title: "Module 4: Full Stack Integration",
        topics: [
          {
            title: "Connecting Frontend & Backend",
            subtopics: ["Axios/Fetch", "CORS", "Environment Variables"],
          },
          {
            title: "State Management",
            subtopics: ["Context API", "Redux Toolkit"],
          },
        ],
      },
      {
        title: "Module 5: Deployment & DevOps",
        topics: [
          {
            title: "Deployment",
            subtopics: ["Vercel (Frontend)", "Heroku/Render (Backend)"],
          },
          {
            title: "CI/CD Basics",
            subtopics: ["GitHub Actions", "Automated Testing"],
          },
        ],
      },
    ];

    form.append("structure", JSON.stringify(structure));
    form.append("image", blob, "mern_course_cover.png");

    console.log("Uploading rich course to:", API_URL);
    const res = await fetch(API_URL, {
      method: "POST",
      body: form,
    });

    const data = await res.json();
    console.log("Response Status:", res.status);

    if (res.ok) {
      console.log("✅ Rich Course Created Successfully!");
      console.log("Title:", data.title);
      console.log("ID:", data._id);
      console.log("Image:", data.image);
    } else {
      console.log("❌ Failed to create course:", data);
    }
  } catch (err) {
    console.error("Script Error:", err);
  }
})();
