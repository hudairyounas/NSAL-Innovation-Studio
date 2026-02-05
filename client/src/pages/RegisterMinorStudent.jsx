import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { ArrowLeft } from "lucide-react";

const RegisterMinorStudent = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    email: "",
    gender: "Male",
    dob: "",
    phone: "",
    cnic: "",
    qualification: "",
    lastInstitute: "",
    course: "",
    permanentAddress: "",
    currentAddress: "",
    password: "",
    image: null,
    cnicFront: null,
    cnicBack: null,
    educationalCertificate: null,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "parent") {
      navigate("/parent/login");
      return;
    }
    fetchCourses();
  }, [user, navigate]);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses");
      setCourses(res.data);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  const onChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onFileChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.files[0] });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) {
          data.append(key, formData[key]);
        }
      });

      const res = await api.post("/parents/register-student", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const studentInfo = res.data.student;
      const isMinor = studentInfo.isMinor;

      // Show success message with age-specific information
      if (isMinor) {
        alert(
          `✅ Student registered successfully!\n\n` +
            `Name: ${studentInfo.name}\n` +
            `Status: Minor (Under 18)\n` +
            `Access: Managed by parent account\n\n` +
            `This student cannot log in independently and will be managed through your parent dashboard.`
        );
      } else {
        alert(
          `✅ Student registered successfully!\n\n` +
            `Name: ${studentInfo.name}\n` +
            `Status: Adult (18+)\n` +
            `Access: Can log in independently\n\n` +
            `The student can now log in using their email and password.`
        );
      }

      navigate("/parent/dashboard");
    } catch (err) {
      // Display specific error message from backend
      const errorMessage =
        err.response?.data?.msg ||
        err.response?.data?.error ||
        "Registration failed. Please try again.";
      setError(errorMessage);

      // Log full error for debugging
      console.error(
        "Student registration error:",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/parent/dashboard")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Register Student
          </h2>
          <p className="text-gray-600 mb-6">
            Register your child for courses at NSAL Innovation Studio
          </p>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-500"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Registration Error
                  </h3>
                  <div className="mt-1 text-sm text-red-700">{error}</div>
                  <p className="mt-2 text-xs text-red-600">
                    Please check the information and try again.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                Personal Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={onChange}
                  required
                />

                <input
                  type="text"
                  name="fatherName"
                  placeholder="Father's Name *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.fatherName}
                  onChange={onChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email Address *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.email}
                  onChange={onChange}
                  required
                />

                <select
                  name="gender"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.gender}
                  onChange={onChange}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="date"
                  name="dob"
                  placeholder="Date of Birth *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.dob}
                  onChange={onChange}
                  required
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone (03xx-xxxxxxx) *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.phone}
                  onChange={onChange}
                  required
                />

                <input
                  type="text"
                  name="cnic"
                  placeholder="CNIC (xxxxx-xxxxxxx-x)"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.cnic}
                  onChange={onChange}
                />
              </div>
            </div>

            {/* Education */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                Education
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="qualification"
                  placeholder="Qualification *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.qualification}
                  onChange={onChange}
                  required
                />

                <input
                  type="text"
                  name="lastInstitute"
                  placeholder="Last Institute *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.lastInstitute}
                  onChange={onChange}
                  required
                />

                <select
                  name="course"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 md:col-span-2"
                  value={formData.course}
                  onChange={onChange}
                  required
                >
                  <option value="">Select Course *</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course.title}>
                      {course.title} - PKR {course.fee}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Document Uploads */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                Required Documents
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600">
                    Profile Picture *
                  </label>
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                    onChange={onFileChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600">
                    CNIC Front Copy *
                  </label>
                  <input
                    type="file"
                    name="cnicFront"
                    accept="image/*"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                    onChange={onFileChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600">
                    CNIC Back Copy *
                  </label>
                  <input
                    type="file"
                    name="cnicBack"
                    accept="image/*"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                    onChange={onFileChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-600">
                    Educational Certificate (Optional)
                  </label>
                  <input
                    type="file"
                    name="educationalCertificate"
                    accept="image/*"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                    onChange={onFileChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4">Address</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <textarea
                  name="permanentAddress"
                  placeholder="Permanent Address *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  value={formData.permanentAddress}
                  onChange={onChange}
                  required
                />

                <textarea
                  name="currentAddress"
                  placeholder="Current Address *"
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  value={formData.currentAddress}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            {/* Account */}
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                Account (for adult students)
              </h3>
              <input
                type="password"
                name="password"
                placeholder="Password (min 8 characters) *"
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
                value={formData.password}
                onChange={onChange}
                required
              />
              <p className="text-sm text-gray-500 mt-2">
                Note: Students under 18 will be marked as minors and managed
                through your parent account.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Registering..." : "Register Student"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterMinorStudent;
