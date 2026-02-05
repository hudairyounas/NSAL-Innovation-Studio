import React, { useState, useEffect } from "react";
import axios from "../../api/axios";

const MarkAttendance = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [students, setStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get("/courses");
      setCourses(res.data);
    } catch (err) {
      console.error("Error fetching courses", err);
    }
  };

  const fetchStudents = async () => {
    if (!selectedCourse) return;
    setLoading(true);
    try {
      // In a real app, filtering students by course would be better on backend
      // But we can filter here for now or just fetch all
      const res = await axios.get("/students");
      const filteredStudents = res.data.filter(
        (s) =>
          s.course === courses.find((c) => c._id === selectedCourse)?.title &&
          s.status === "Approved" &&
          s.status !== "Completed"
      );
      setStudents(filteredStudents);

      // Initialize all as Absent or fetch existing if needed (skipping fetch existing for MVP simplicity)
      const initialData = {};
      filteredStudents.forEach((s) => {
        initialData[s._id] = "Absent";
      });
      setAttendanceData(initialData);
    } catch (err) {
      console.error("Error fetching students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCourse) {
      fetchStudents();
    }
  }, [selectedCourse]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        courseId: selectedCourse,
        date: attendanceDate,
        attendanceData: Object.entries(attendanceData).map(
          ([studentId, status]) => ({
            studentId,
            status,
          })
        ),
      };

      await axios.post("/attendance/mark", payload);
      setMessage({ type: "success", text: "Attendance marked successfully!" });
    } catch (err) {
      console.error("Error marking attendance", err);
      setMessage({ type: "error", text: "Failed to mark attendance" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden p-8">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-8">
          Mark Attendance
        </h2>

        {message.text && (
          <div
            className={`mb-6 p-4 rounded-lg text-sm ${
              message.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Select Course
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Choose a course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {selectedCourse && students.length > 0 && (
          <form onSubmit={handleSubmit}>
            <div className="overflow-x-auto mb-8">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {student.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center space-x-4">
                          {["Present", "Absent", "Late", "Leave"].map(
                            (status) => (
                              <label
                                key={status}
                                className={`flex items-center space-x-2 cursor-pointer px-3 py-1 rounded-full border transition-all ${
                                  attendanceData[student._id] === status
                                    ? status === "Present"
                                      ? "bg-green-100 border-green-500 text-green-700"
                                      : status === "Absent"
                                      ? "bg-red-100 border-red-500 text-red-700"
                                      : "bg-yellow-100 border-yellow-500 text-yellow-700"
                                    : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`status-${student._id}`}
                                  value={status}
                                  checked={
                                    attendanceData[student._id] === status
                                  }
                                  onChange={() =>
                                    handleStatusChange(student._id, status)
                                  }
                                  className="hidden"
                                />
                                <span className="text-xs font-bold">
                                  {status}
                                </span>
                              </label>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all active:scale-95 ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800"
              }`}
            >
              {loading ? "Saving..." : "Save Attendance"}
            </button>
          </form>
        )}

        {selectedCourse && students.length === 0 && !loading && (
          <div className="text-center text-gray-500 py-8">
            No students found for this course.
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkAttendance;
