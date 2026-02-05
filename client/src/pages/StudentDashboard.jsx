import {
  Activity,
  BookOpen,
  User,
  X,
  Save,
  Edit2,
  Award,
  CalendarCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import getImageUrl from "../utils/imageUrl";
import PayerSelectionModal from "../components/PayerSelectionModal";
import ProgressTracker from "../components/ProgressTracker";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [studentProfile, setStudentProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPayerModal, setShowPayerModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    fatherName: "",
    phone: "",
    cnic: "",
  });

  const { user, logout } = useAuth();

  useEffect(() => {
    if (user) {
      fetchStudentProfile();
      if (user.isFirstLogin) {
        setShowPayerModal(true);
      }
    }
  }, [user]);

  const handlePayerModalClose = () => {
    setShowPayerModal(false);
    fetchStudentProfile(); // Refresh profile to get updated feePayer info
  };

  const fetchStudentProfile = async () => {
    try {
      // Use robust ID resolution
      const studentId =
        user?.studentId ||
        user?.referenceId?._id ||
        user?.referenceId ||
        user?._id;
      if (!studentId) return;

      const res = await api.get(`/students/${studentId}`);
      setStudentProfile(res.data);
      setFormData({
        name: res.data.name,
        fatherName: res.data.fatherName,
        phone: res.data.phone,
        cnic: res.data.cnic,
        notificationPreference:
          res.data.notificationPreference || "Both Student & Parent",
      });
    } catch (err) {
      console.error("Error fetching profile", err);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const studentId =
        user?.studentId ||
        user?.referenceId?._id ||
        user?.referenceId ||
        user?._id;
      await api.put(`/students/${studentId}`, formData);
      setIsEditing(false);
      fetchStudentProfile(); // Refresh data
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update profile");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-primary/10 shadow-inner">
              {studentProfile?.image ? (
                <img
                  src={getImageUrl(studentProfile.image)}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-300" />
                </div>
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Student Dashboard
              </h1>
              <p className="text-gray-600">
                Welcome back, {studentProfile ? studentProfile.name : "Student"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-xl font-semibold transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Status Card */}
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-yellow-400">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Activity className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Admission Status
                </h3>
                <p className="text-sm text-gray-500">
                  Current application state
                </p>
              </div>
            </div>
            <p
              className={`text-2xl font-bold ${
                studentProfile?.status === "Approved"
                  ? "text-green-600"
                  : studentProfile?.status === "Rejected"
                    ? "text-red-600"
                    : "text-yellow-600"
              }`}
            >
              {studentProfile?.status || "Pending"}
            </p>
            <button
              onClick={() => setIsEditing(true)}
              className="text-blue-600 hover:underline flex items-center gap-2 mt-4 cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          </div>

          {/* Course Card */}
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-400">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Enrolled Course
                </h3>
                <p className="text-sm text-gray-500">Your selected program</p>
              </div>
            </div>
            <p className="text-gray-900 font-medium">
              {studentProfile?.course || "N/A"}
            </p>
            {(studentProfile?.enrolledCourses?.[0]?.courseId ||
              studentProfile?.course) && (
              <button
                onClick={() =>
                  navigate(
                    `/course/${studentProfile.enrolledCourses?.[0]?.courseId || studentProfile.course}/player`,
                  )
                }
                className="mt-4 w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" /> Go to Course
              </button>
            )}
          </div>

          {/* Certificate Card */}
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-400">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  My Certificates
                </h3>
                <p className="text-sm text-gray-500">View and download</p>
              </div>
            </div>
            <button
              onClick={() => navigate("/student/certificates")}
              className="mt-4 w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer"
            >
              View All
            </button>
          </div>

          {/* Attendance Card */}
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-indigo-400">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-indigo-100 rounded-lg">
                <CalendarCheck className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  My Attendance
                </h3>
                <p className="text-sm text-gray-500">Check your record</p>
              </div>
            </div>
            <button
              onClick={() => navigate("/student/attendance")}
              className="mt-4 w-full py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition cursor-pointer"
            >
              View Record
            </button>
          </div>
        </div>

        {/* Learning Progress Section */}
        {(studentProfile?.enrolledCourses?.[0]?.courseId ||
          studentProfile?.course) && (
          <div className="mt-8">
            <h2 className="text-2xl font-black text-gray-900 mb-6">
              Course Learning Path
            </h2>
            <ProgressTracker
              courseId={
                studentProfile.enrolledCourses?.[0]?.courseId ||
                studentProfile.course
              }
              studentId={user?.studentId || user?.referenceId?._id || user?._id}
            />
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>

            <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Father's Name
                </label>
                <input
                  type="text"
                  value={formData.fatherName}
                  onChange={(e) =>
                    setFormData({ ...formData, fatherName: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CNIC
                </label>
                <input
                  type="text"
                  value={formData.cnic}
                  onChange={(e) =>
                    setFormData({ ...formData, cnic: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notification Preference
                </label>
                <select
                  value={formData.notificationPreference}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notificationPreference: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="Student only">Student only</option>
                  <option value="Parent only">Parent only</option>
                  <option value="Both Student & Parent">
                    Both Student & Parent
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-5 h-5" />
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Payer Selection Modal */}
      <PayerSelectionModal
        isOpen={showPayerModal}
        onClose={() => setShowPayerModal(false)}
        onCompletion={handlePayerModalClose}
      />
    </div>
  );
};

export default StudentDashboard;
