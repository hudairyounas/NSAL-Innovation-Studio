import axios from "../api/axios";
import { Calendar, Clock, AlertCircle, Filter } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";

const StudentAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const { user } = useAuth();
  const studentId =
    user?.studentId || user?.referenceId?._id || user?.referenceId || user?._id;

  const [filterMonth, setFilterMonth] = useState("All");

  useEffect(() => {
    if (studentId) {
      fetchAttendance();
    }
  }, [studentId]);

  useEffect(() => {
    applyFilter();
  }, [attendance, filterStatus, filterMonth]);

  const fetchAttendance = async () => {
    try {
      const res = await axios.get(`/attendance/student/${studentId}`);
      // Default sort by date descending
      const sortedData = res.data.sort(
        (a, b) => new Date(b.date) - new Date(a.date),
      );
      setAttendance(sortedData);
    } catch (err) {
      console.error("Error fetching attendance", err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => {
    let filtered = attendance;

    // Status Filter
    if (filterStatus !== "All") {
      filtered = filtered.filter((record) => record.status === filterStatus);
    }

    // Month Filter
    if (filterMonth !== "All") {
      filtered = filtered.filter((record) => {
        const date = new Date(record.date);
        return date.getMonth() === parseInt(filterMonth);
      });
    }

    setFilteredAttendance(filtered);
  };

  if (loading)
    return <div className="p-8 text-center">Loading Attendance...</div>;

  // Calculate Stats based on TOTAL attendance
  const total = attendance.length;
  const present = attendance.filter((a) => a.status === "Present").length;
  const percentage = total === 0 ? 0 : Math.round((present / total) * 100);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 mt-16">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-bold text-gray-900">
            My Attendance Record
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-semibold text-gray-700 cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="Leave">Leave</option>
              </select>
            </div>

            {/* Month Filter */}
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
              <Calendar className="w-4 h-4 text-gray-400" />
              <select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-semibold text-gray-700 cursor-pointer"
              >
                <option value="All">All Months</option>
                {months.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="bg-white p-6 rounded-2xl shadow-md mb-8 flex items-center justify-between border-l-4 border-indigo-500">
          <div>
            <h3 className="text-gray-500 font-medium">Overall Attendance</h3>
            <p className="text-4xl font-bold text-indigo-600">{percentage}%</p>
          </div>
          <div className="text-right">
            <p className="text-gray-600">
              <span className="font-bold text-green-600">{present}</span>{" "}
              Present
            </p>
            <p className="text-gray-600">
              <span className="font-bold text-gray-900">{total}</span> Total
              Days
            </p>
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
          {filteredAttendance.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {filterStatus === "All"
                ? "No attendance records found."
                : `No records found with status: ${filterStatus}`}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredAttendance.map((record) => (
                <div
                  key={record._id}
                  className="p-4 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {new Date(record.date).toLocaleDateString(undefined, {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center mt-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {record.courseId?.title || "Course"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      record.status === "Present"
                        ? "bg-green-100 text-green-700"
                        : record.status === "Absent"
                          ? "bg-red-100 text-red-700"
                          : record.status === "Late"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;
