import React, { useState, useEffect, useMemo } from "react";
import api from "../../api/axios";
import AdminPayments from "./AdminPayments";
import {
  Users,
  BookOpen,
  FileText,
  LogOut,
  Search,
  Trash2,
  Edit,
  Download,
  CheckCircle,
  XCircle,
  Eye,
  X,
  Plus,
  Menu,
  Activity,
  Award,
  CalendarCheck,
  PieChart,
  DollarSign,
  GraduationCap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import { useAuth } from "../../context/AuthContext";
import getImageUrl from "../../utils/imageUrl";
import { getFileUrl } from "../../utils/fileUrl";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [courseFormData, setCourseFormData] = useState({
    title: "",
    duration: "",
    fee: "",
    description: "",
    image: null,
  });
  const [isEditStudentModalOpen, setIsEditStudentModalOpen] = useState(false);
  const [editStudentFormData, setEditStudentFormData] = useState({
    _id: "",
    name: "",
    fatherName: "",
    email: "",
    phone: "",
    cnic: "",
    course: "",
    gender: "",
    message: "",
    status: "",
    image: null,
  });
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewTab, setViewTab] = useState("profile");
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceFilterMonth, setAttendanceFilterMonth] = useState("All");
  const [attendanceFilterDate, setAttendanceFilterDate] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "admissionDate",
    direction: "desc",
  });
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    students: 0,
    teachers: 0,
    parents: 0,
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [parents, setParents] = useState([]);
  const [isAddTeacherModalOpen, setIsAddTeacherModalOpen] = useState(false);
  const [isAddParentModalOpen, setIsAddParentModalOpen] = useState(false);
  const [teacherFormData, setTeacherFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    specialization: "",
    qualification: "",
    address: "",
  });
  const [parentFormData, setParentFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cnic: "",
    password: "",
    address: "",
    studentIds: [],
  });
  const [isManageStudentsModalOpen, setIsManageStudentsModalOpen] =
    useState(false);
  const [selectedParentForManagement, setSelectedParentForManagement] =
    useState(null);
  const [studentSearchQuery, setStudentSearchQuery] = useState("");

  const handleLinkStudent = async (parentId, studentId) => {
    try {
      const res = await api.put(`/parents/${parentId}/link`, { studentId });
      // Update local state
      const updatedParents = parents.map((p) => {
        if (p._id === parentId) {
          // We need simple objects for the list, but the response returns full populated objects?
          // The backend returns populate('students').
          return { ...p, students: res.data };
        }
        return p;
      });
      setParents(updatedParents);

      // Also update the selected parent object so the modal refreshes
      setSelectedParentForManagement({
        ...selectedParentForManagement,
        students: res.data,
      });
      alert("Student linked successfully");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to link student");
    }
  };

  const handleUnlinkStudent = async (parentId, studentId) => {
    if (!window.confirm("Are you sure you want to unlink this student?"))
      return;
    try {
      const res = await api.put(`/parents/${parentId}/unlink`, { studentId });
      // Update local state
      const updatedParents = parents.map((p) => {
        if (p._id === parentId) {
          return { ...p, students: res.data };
        }
        return p;
      });
      setParents(updatedParents);

      // Update selected parent
      setSelectedParentForManagement({
        ...selectedParentForManagement,
        students: res.data,
      });
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.msg || "Failed to unlink student");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, coursesRes, statsRes, teachersRes, parentsRes] =
        await Promise.all([
          api.get("/students"),
          api.get("/courses"),
          api.get("/auth/stats"),
          api.get("/teachers"),
          api.get("/parents"),
        ]);

      setStudents(studentsRes.data);
      setCourses(coursesRes.data);
      setTeachers(teachersRes.data);
      setParents(parentsRes.data);
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
        setRecentLogs(statsRes.data.recentLogs);
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      // Fallback for students/courses if stats fails
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses");
      setCourses(res.data);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  const fetchDashboardStats = async () => {
    // Optionally implement a separate stats fetch or rely on fetchData
    fetchData();
  };

  const fetchTeachers = async () => {
    try {
      const res = await api.get("/teachers");
      setTeachers(res.data);
    } catch (err) {
      console.error("Error fetching teachers:", err);
    }
  };

  const fetchParents = async () => {
    try {
      const res = await api.get("/parents");
      setParents(res.data);
    } catch (err) {
      console.error("Error fetching parents:", err);
    }
  };

  const fetchStudentAttendance = async (studentId) => {
    try {
      setAttendanceLoading(true);
      const res = await api.get(`/attendance/student/${studentId}`);
      setStudentAttendance(res.data);
      setAttendanceLoading(false);
    } catch (err) {
      console.error("Error fetching attendance:", err);
      setAttendanceLoading(false);
    }
  };

  const handleSort = (key) => {
    let direction = "desc";
    if (sortConfig.key === key && sortConfig.direction === "desc") {
      direction = "asc";
    }
    setSortConfig({ key, direction });
  };

  const sortedStudents = useMemo(() => {
    const sortableStudents = [...students];
    if (sortConfig.key !== null) {
      sortableStudents.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableStudents;
  }, [students, sortConfig]);

  // Unused handlers removed (handleStatusUpdate, handleDelete)

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("title", courseFormData.title);
      formData.append("duration", courseFormData.duration);
      formData.append("fee", courseFormData.fee);
      formData.append("description", courseFormData.description);
      if (courseFormData.image) {
        formData.append("image", courseFormData.image);
      }

      await api.post("/courses", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setIsAddCourseModalOpen(false);
      setCourseFormData({
        title: "",
        duration: "",
        fee: "",
        description: "",
        image: null,
      });
      fetchCourses();
      alert("Course added successfully!");
    } catch (err) {
      console.error("Error adding course:", err);
      alert("Failed to add course");
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      await api.post("/teachers", teacherFormData);
      setIsAddTeacherModalOpen(false);
      setTeacherFormData({
        name: "",
        email: "",
        phone: "",
        password: "",
        specialization: "",
        qualification: "",
        address: "",
      });
      fetchTeachers();
      alert("Teacher added successfully!");
    } catch (err) {
      console.error("Error adding teacher:", err);
      alert(err.response?.data?.msg || "Failed to add teacher");
    }
  };

  const handleAddParent = async (e) => {
    e.preventDefault();
    try {
      await api.post("/parents", parentFormData);
      setIsAddParentModalOpen(false);
      setParentFormData({
        name: "",
        email: "",
        phone: "",
        cnic: "",
        password: "",
        address: "",
        studentIds: [],
      });
      fetchParents();
      alert("Parent added successfully!");
    } catch (err) {
      console.error("Error adding parent:", err);
      alert(err.response?.data?.msg || "Failed to add parent");
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await api.delete(`/courses/${id}`);
      setCourses(courses.filter((c) => c._id !== id));
    } catch (err) {
      console.error("Error deleting course:", err);
      alert("Failed to delete course");
    }
  };

  // Handle opening the edit modal
  const handleEditStudentClick = (student) => {
    setEditStudentFormData({
      _id: student._id,
      name: student.name,
      fatherName: student.fatherName,
      email: student.email,
      phone: student.phone,
      cnic: student.cnic,
      course: student.course,
      gender: student.gender,
      message: student.message,
      status: student.status,
      image: null, // Reset image input
    });
    setIsEditStudentModalOpen(true);
  };

  // Handle submitting the update
  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", editStudentFormData.name);
      formData.append("fatherName", editStudentFormData.fatherName);
      formData.append("email", editStudentFormData.email);
      formData.append("phone", editStudentFormData.phone);
      formData.append("cnic", editStudentFormData.cnic);
      formData.append("course", editStudentFormData.course);
      formData.append("gender", editStudentFormData.gender);
      formData.append("message", editStudentFormData.message);
      formData.append("status", editStudentFormData.status);
      if (editStudentFormData.image) {
        formData.append("image", editStudentFormData.image);
      }

      await api.put(`/students/${editStudentFormData._id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setIsEditStudentModalOpen(false);
      fetchStudents(); // Refresh list
      // alert("Student profile updated successfully!");
    } catch (err) {
      console.error("Error updating student:", err);
      alert("Failed to update student profile");
    }
  };

  const generateFeeSlip = (student) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.text("NSAL INNOVATION STUDIO", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text("Fee Receipt", 105, 30, { align: "center" });

    // Details
    doc.text(`Student Name: ${student.name}`, 20, 50);
    doc.text(`Course: ${student.course}`, 20, 60);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 70);
    doc.text(`Fee Amount: PKR 5000`, 20, 80);
    doc.text(`Status: ${student.feeStatus}`, 20, 90);

    // Footer
    doc.text("Authorized Signature", 150, 130);
    doc.line(140, 125, 190, 125); // Signature line

    doc.save(`${student.name}_FeeSlip.pdf`);
  };

  const handleDeleteStudent = async (id, name) => {
    if (
      window.confirm(
        `Are you sure you want to delete student "${name}"? This will PERMANENTLY remove all their data, including attendance, fees, and certificates.`,
      )
    ) {
      try {
        await api.delete(`/students/${id}`);
        setStudents(students.filter((s) => s._id !== id));
        fetchData(); // Refetch stats and other data to update dashboard
        alert("Student and all associated data deleted successfully");
      } catch (err) {
        console.error("Error deleting student:", err);
        alert(err.response?.data?.msg || "Failed to delete student");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex relative mt-20">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary text-white flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 flex justify-between items-center h-16 border-b border-gray-700">
          <h2 className="text-2xl font-bold">NSAL Admin</h2>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-gray-400 hover:text-white focus:outline-none"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <button
            onClick={() => {
              setActiveTab("dashboard");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "dashboard" ? "bg-secondary" : "hover:bg-white/10"
            }`}
          >
            <div className="w-5 h-5">
              <Activity className="w-5 h-5" />
            </div>
            Dashboard
          </button>
          <button
            onClick={() => {
              setActiveTab("students");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "students" ? "bg-secondary" : "hover:bg-white/10"
            }`}
          >
            <Users className="w-5 h-5" />
            Students
          </button>
          <button
            onClick={() => {
              setActiveTab("teachers");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "teachers" ? "bg-secondary" : "hover:bg-white/10"
            }`}
          >
            <Users className="w-5 h-5" />
            Teachers
          </button>
          <button
            onClick={() => {
              setActiveTab("parents");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "parents" ? "bg-secondary" : "hover:bg-white/10"
            }`}
          >
            <Users className="w-5 h-5" />
            Parents
          </button>
          <button
            onClick={() => {
              navigate("/admin/courses");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-white/10`}
          >
            <BookOpen className="w-5 h-5" />
            Manage Courses
          </button>
          <button
            onClick={() => {
              setActiveTab("certificates");
              setIsSidebarOpen(false);
              navigate("/admin/certificates");
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "certificates"
                ? "bg-secondary"
                : "hover:bg-white/10"
            }`}
          >
            <Award className="w-5 h-5" />
            Certificates
          </button>
          <button
            onClick={() => {
              navigate("/admin/fees");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors hover:bg-white/10`}
          >
            <DollarSign className="w-5 h-5" />
            Manage Fees
          </button>
          <button
            onClick={() => {
              setActiveTab("mark-attendance");
              setIsSidebarOpen(false);
              navigate("/admin/attendance/mark");
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "mark-attendance"
                ? "bg-secondary"
                : "hover:bg-white/10"
            }`}
          >
            <CalendarCheck className="w-5 h-5" />
            Mark Attendance
          </button>
          <button
            onClick={() => {
              setActiveTab("attendance-analytics");
              setIsSidebarOpen(false);
              navigate("/admin/attendance/analytics");
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "attendance-analytics"
                ? "bg-secondary"
                : "hover:bg-white/10"
            }`}
          >
            <PieChart className="w-5 h-5" />
            Analytics
          </button>
          <button
            onClick={() => {
              setActiveTab("payments");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activeTab === "payments" ? "bg-secondary" : "hover:bg-white/10"
            }`}
          >
            <DollarSign className="w-5 h-5" />
            Fee Payments
          </button>
        </nav>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full">
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-3xl font-bold text-primary">
                Dashboard Overview
              </h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 font-medium">Total Users</h3>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-primary">
                  {stats.totalUsers}
                </p>
                <p className="text-gray-400 text-sm mt-2">Unique accounts</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 font-medium">Students</h3>
                  <GraduationCap className="w-8 h-8 text-green-500" />
                </div>
                <p className="text-3xl font-bold text-primary">
                  {stats.students}
                </p>
                <p className="text-gray-400 text-sm mt-2">Active students</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 font-medium">Teachers</h3>
                  <Users className="w-8 h-8 text-purple-500" />
                </div>
                <p className="text-3xl font-bold text-primary">
                  {stats.teachers}
                </p>
                <p className="text-gray-400 text-sm mt-2">Faculty members</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 font-medium">Parents</h3>
                  <Users className="w-8 h-8 text-orange-500" />
                </div>
                <p className="text-3xl font-bold text-primary">
                  {stats.parents}
                </p>
                <p className="text-gray-400 text-sm mt-2">Guardians</p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 font-medium">Courses</h3>
                  <BookOpen className="w-8 h-8 text-indigo-500" />
                </div>
                <p className="text-3xl font-bold text-primary">
                  {courses.length}
                </p>
                <p className="text-gray-400 text-sm mt-2">Offered programs</p>
              </div>
            </div>

            {/* Recent Activity Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                  <Activity className="w-5 h-5 text-secondary" />
                  Recent Activity (Login Logs)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50/50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                        User
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Role
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                        IP Address
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Time
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {recentLogs.map((log) => (
                      <tr
                        key={log._id}
                        className="hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-700">
                            {log.username}
                          </span>
                        </td>
                        <td className="px-6 py-4 capitalize text-sm text-gray-600">
                          {log.role || "Guest"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {log.ip}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(log.loginTime).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                              log.status === "Success"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {log.status}
                          </span>
                          {log.failureReason && (
                            <span className="block text-[10px] text-red-400 mt-1">
                              {log.failureReason}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {recentLogs.length === 0 && (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-6 py-8 text-center text-gray-400 italic"
                        >
                          No recent login activity found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {activeTab === "payments" && <AdminPayments />}
        {activeTab === "students" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold text-primary">
                  Student Management
                </h1>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-secondary"
                  />
                </div>
                <select
                  className="px-4 py-2 rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-secondary cursor-pointer"
                  onChange={(e) => handleSort(e.target.value)}
                  value={sortConfig.key}
                >
                  <option value="admissionDate">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="status">Sort by Status</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Student (Roll #)
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Course
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Date
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Status
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sortedStudents.map((student) => (
                    <tr key={student._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">
                            {student.name}
                          </span>
                          <span className="text-xs text-secondary font-bold">
                            {student.rollNumber || "PENDING"}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            {student.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{student.course}</td>
                      <td className="px-6 py-4">
                        {new Date(student.admissionDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            student.status === "Approved"
                              ? "bg-green-100 text-green-600"
                              : student.status === "Rejected"
                                ? "bg-red-100 text-red-600"
                                : "bg-yellow-100 text-yellow-600"
                          }`}
                        >
                          {student.status || "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        {/* View Button */}
                        <button
                          onClick={() => {
                            setSelectedStudent(student);
                            setIsViewModalOpen(true);
                            setViewTab("profile");
                            fetchStudentAttendance(student._id);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() => handleEditStudentClick(student)}
                          className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                          title="Edit Student"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => generateFeeSlip(student)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Generate Fee Slip"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteStudent(student._id, student.name)
                          }
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === "teachers" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold text-primary">
                  Teacher Management
                </h1>
              </div>
              <button
                onClick={() => setIsAddTeacherModalOpen(true)}
                className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-secondary transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Teacher
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Name
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Specialization
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Phone
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {teachers.map((t) => (
                    <tr key={t._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">
                            {t.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {t.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{t.specialization}</td>
                      <td className="px-6 py-4">{t.phone}</td>
                      <td className="px-6 py-4">
                        <button
                          onClick={async () => {
                            if (
                              window.confirm(
                                "Delete this teacher and their login account?",
                              )
                            ) {
                              await api.delete(`/teachers/${t._id}`);
                              fetchTeachers();
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* Add Teacher Modal */}
        {isAddTeacherModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
              <button
                onClick={() => setIsAddTeacherModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X />
              </button>
              <h2 className="text-2xl font-bold mb-6">Add New Teacher</h2>
              <form onSubmit={handleAddTeacher} className="space-y-4">
                <input
                  type="text"
                  placeholder="Name"
                  required
                  className="w-full p-2 border rounded"
                  value={teacherFormData.name}
                  onChange={(e) =>
                    setTeacherFormData({
                      ...teacherFormData,
                      name: e.target.value,
                    })
                  }
                />
                <input
                  type="email"
                  placeholder="Email"
                  required
                  className="w-full p-2 border rounded"
                  value={teacherFormData.email}
                  onChange={(e) =>
                    setTeacherFormData({
                      ...teacherFormData,
                      email: e.target.value,
                    })
                  }
                />
                <input
                  type="password"
                  placeholder="Login Password"
                  required
                  className="w-full p-2 border rounded"
                  value={teacherFormData.password}
                  onChange={(e) =>
                    setTeacherFormData({
                      ...teacherFormData,
                      password: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Phone"
                  required
                  className="w-full p-2 border rounded"
                  value={teacherFormData.phone}
                  onChange={(e) =>
                    setTeacherFormData({
                      ...teacherFormData,
                      phone: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Specialization"
                  className="w-full p-2 border rounded"
                  value={teacherFormData.specialization}
                  onChange={(e) =>
                    setTeacherFormData({
                      ...teacherFormData,
                      specialization: e.target.value,
                    })
                  }
                />
                <button
                  type="submit"
                  className="w-full bg-primary text-white p-2 rounded hover:bg-secondary"
                >
                  Create Account
                </button>
              </form>
            </div>
          </div>
        )}
        {activeTab === "parents" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold text-primary">
                  Parent Management
                </h1>
              </div>
              <button
                onClick={() => setIsAddParentModalOpen(true)}
                className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-secondary transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Parent
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Name
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Students
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Phone
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {parents.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">
                            {p.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {p.email}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {p.students?.map((s) => s.name).join(", ") ||
                          "No students linked"}
                      </td>
                      <td className="px-6 py-4">{p.phone}</td>
                      <td className="px-6 py-4 flex items-center">
                        <button
                          onClick={() => {
                            setSelectedParentForManagement(p);
                            setIsManageStudentsModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg mr-2"
                          title="Manage Linked Students"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                        <button
                          onClick={async () => {
                            if (
                              window.confirm(
                                "Delete this parent and their login account?",
                              )
                            ) {
                              await api.delete(`/parents/${p._id}`);
                              fetchParents();
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* Add Parent Modal */}
        {isAddParentModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
              <button
                onClick={() => setIsAddParentModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X />
              </button>
              <h2 className="text-2xl font-bold mb-6">Add New Parent</h2>
              <form onSubmit={handleAddParent} className="space-y-4">
                <input
                  type="text"
                  placeholder="Name"
                  required
                  className="w-full p-2 border rounded"
                  value={parentFormData.name}
                  onChange={(e) =>
                    setParentFormData({
                      ...parentFormData,
                      name: e.target.value,
                    })
                  }
                />
                <input
                  type="email"
                  placeholder="Email"
                  required
                  className="w-full p-2 border rounded"
                  value={parentFormData.email}
                  onChange={(e) =>
                    setParentFormData({
                      ...parentFormData,
                      email: e.target.value,
                    })
                  }
                />
                <input
                  type="password"
                  placeholder="Login Password"
                  required
                  className="w-full p-2 border rounded"
                  value={parentFormData.password}
                  onChange={(e) =>
                    setParentFormData({
                      ...parentFormData,
                      password: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Phone"
                  required
                  className="w-full p-2 border rounded"
                  value={parentFormData.phone}
                  onChange={(e) =>
                    setParentFormData({
                      ...parentFormData,
                      phone: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="CNIC"
                  className="w-full p-2 border rounded"
                  value={parentFormData.cnic}
                  onChange={(e) =>
                    setParentFormData({
                      ...parentFormData,
                      cnic: e.target.value,
                    })
                  }
                />

                <div className="max-h-32 overflow-y-auto border p-2 rounded">
                  <p className="text-xs text-gray-500 mb-2">Link Students:</p>
                  {students.map((s) => (
                    <label
                      key={s._id}
                      className="flex items-center gap-2 text-sm mb-1"
                    >
                      <input
                        type="checkbox"
                        checked={parentFormData.studentIds.includes(s._id)}
                        onChange={(e) => {
                          const ids = e.target.checked
                            ? [...parentFormData.studentIds, s._id]
                            : parentFormData.studentIds.filter(
                                (id) => id !== s._id,
                              );
                          setParentFormData({
                            ...parentFormData,
                            studentIds: ids,
                          });
                        }}
                      />
                      {s.name}
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary text-white p-2 rounded hover:bg-secondary"
                >
                  Create Account
                </button>
              </form>
            </div>
          </div>
        )}
        {activeTab === "courses" && (
          <div className="space-y-6 mt-8 md:mt-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold text-primary">
                  Course Management
                </h1>
              </div>
              <button
                onClick={() => setIsAddCourseModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                Add Course
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Title
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Duration
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Fee (PKR)
                    </th>
                    <th className="px-6 py-4 font-semibold text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {Array.isArray(courses) &&
                    courses.map((course) => (
                      <tr key={course._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {course.title}
                        </td>
                        <td className="px-6 py-4">{course.duration}</td>
                        <td className="px-6 py-4">{course.fee}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDeleteCourse(course._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  {courses.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-8 text-center text-gray-500"
                      >
                        No courses available. Add one to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* Add Course Modal */}
        {isAddCourseModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 relative animate-in fade-in zoom-in duration-200">
              <button
                onClick={() => setIsAddCourseModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold mb-6">Add New Course</h2>

              <form onSubmit={handleAddCourse} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course Title
                  </label>
                  <input
                    type="text"
                    required
                    value={courseFormData.title}
                    onChange={(e) =>
                      setCourseFormData({
                        ...courseFormData,
                        title: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Web Development"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    required
                    value={courseFormData.duration}
                    onChange={(e) =>
                      setCourseFormData({
                        ...courseFormData,
                        duration: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                    placeholder="e.g. 3 Months"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fee (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={courseFormData.fee}
                    onChange={(e) =>
                      setCourseFormData({
                        ...courseFormData,
                        fee: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                    placeholder="e.g. 5000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    value={courseFormData.description}
                    onChange={(e) =>
                      setCourseFormData({
                        ...courseFormData,
                        description: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
                    rows="3"
                    placeholder="Course details..."
                  ></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setCourseFormData({
                        ...courseFormData,
                        image: e.target.files[0],
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Add Course
                </button>
              </form>
            </div>
          </div>
        )}
        {/* View Student Modal */}
        {isViewModalOpen && selectedStudent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="mb-6 flex items-center gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden border border-gray-200">
                  {selectedStudent.image ? (
                    <img
                      src={getImageUrl(selectedStudent.image)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Users className="w-10 h-10 text-gray-400" />
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Student Details
                  </h2>
                  <p className="text-sm text-gray-500">
                    Full profile information
                  </p>
                </div>
              </div>

              {/* Modal Tabs */}
              <div className="flex border-b border-gray-100 mb-6 font-medium">
                <button
                  onClick={() => setViewTab("profile")}
                  className={`px-6 py-2 border-b-2 transition ${
                    viewTab === "profile"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Profile
                </button>
                <button
                  onClick={() => setViewTab("attendance")}
                  className={`px-6 py-2 border-b-2 transition ${
                    viewTab === "attendance"
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  Attendance History
                </button>
              </div>

              {viewTab === "profile" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Full Name
                      </h3>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedStudent.name}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Email
                      </h3>
                      <p className="text-gray-900">{selectedStudent.email}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Phone
                      </h3>
                      <p className="text-gray-900">{selectedStudent.phone}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        CNIC
                      </h3>
                      <p className="text-gray-900">{selectedStudent.cnic}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Roll Number
                      </h3>
                      <p className="text-secondary font-bold">
                        {selectedStudent.rollNumber || "Not Assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Father's Name
                      </h3>
                      <p className="text-gray-900">
                        {selectedStudent.fatherName}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Course
                      </h3>
                      <p className="text-gray-900">{selectedStudent.course}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Gender
                      </h3>
                      <p className="text-gray-900">{selectedStudent.gender}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">
                        Admission Date
                      </h3>
                      <p className="text-gray-900">
                        {new Date(
                          selectedStudent.admissionDate,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-bold text-primary mb-4">
                      Verification Documents
                    </h3>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {selectedStudent.documents?.cnicFront && (
                        <a
                          href={getFileUrl(selectedStudent.documents.cnicFront)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-gray-600">
                            CNIC FRONT
                          </span>
                        </a>
                      )}
                      {selectedStudent.documents?.cnicBack && (
                        <a
                          href={getFileUrl(selectedStudent.documents.cnicBack)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-gray-600">
                            CNIC BACK
                          </span>
                        </a>
                      )}
                      {selectedStudent.documents?.educationalCertificate && (
                        <a
                          href={getFileUrl(
                            selectedStudent.documents.educationalCertificate,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-gray-600">
                            QUALIFICATION
                          </span>
                        </a>
                      )}
                      {selectedStudent.documents?.formB && (
                        <a
                          href={getFileUrl(selectedStudent.documents.formB)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group"
                        >
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold text-gray-600">
                            FORM-B
                          </span>
                        </a>
                      )}
                      {(!selectedStudent.documents ||
                        Object.values(selectedStudent.documents).every(
                          (v) => !v,
                        )) && (
                        <p className="col-span-4 text-center py-4 text-gray-400 text-xs italic">
                          No documents uploaded for this student.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">
                      Message / Address
                    </h3>
                    <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                      {selectedStudent.message || "No message provided."}
                    </p>
                  </div>

                  <div className="md:col-span-2 pt-4 flex justify-end gap-3">
                    <button
                      onClick={() => setIsViewModalOpen(false)}
                      className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Attendance Filters */}
                  <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                    <div className="flex flex-wrap gap-4">
                      {/* Month Filter */}
                      <div>
                        <label className="block text-[10px] uppercase text-gray-500 mb-1 ml-1 font-bold">
                          Month
                        </label>
                        <select
                          value={attendanceFilterMonth}
                          onChange={(e) =>
                            setAttendanceFilterMonth(e.target.value)
                          }
                          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none bg-white"
                        >
                          <option value="All">All Months</option>
                          {[
                            "Jan",
                            "Feb",
                            "Mar",
                            "Apr",
                            "May",
                            "Jun",
                            "Jul",
                            "Aug",
                            "Sep",
                            "Oct",
                            "Nov",
                            "Dec",
                          ].map((m, i) => (
                            <option key={m} value={i}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Date Filter */}
                      <div>
                        <label className="block text-[10px] uppercase text-gray-500 mb-1 ml-1 font-bold">
                          Specific Date
                        </label>
                        <input
                          type="date"
                          value={attendanceFilterDate}
                          onChange={(e) =>
                            setAttendanceFilterDate(e.target.value)
                          }
                          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setAttendanceFilterDate("");
                        setAttendanceFilterMonth("All");
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Clear Filters
                    </button>
                  </div>

                  <div className="max-h-[400px] overflow-y-auto border border-gray-100 rounded-xl">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100 sticky top-0">
                        <tr>
                          <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                            Date
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {attendanceLoading ? (
                          <tr>
                            <td
                              colSpan="2"
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              Loading attendance...
                            </td>
                          </tr>
                        ) : studentAttendance.filter((record) => {
                            const d = new Date(record.date);
                            const matchMonth =
                              attendanceFilterMonth === "All" ||
                              d.getMonth() === parseInt(attendanceFilterMonth);

                            let matchDate = true;
                            if (attendanceFilterDate) {
                              const selectedDate = new Date(
                                attendanceFilterDate,
                              );
                              matchDate =
                                d.getFullYear() ===
                                  selectedDate.getFullYear() &&
                                d.getMonth() === selectedDate.getMonth() &&
                                d.getDate() === selectedDate.getDate();
                            }
                            return matchMonth && matchDate;
                          }).length === 0 ? (
                          <tr>
                            <td
                              colSpan="2"
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              No matching records found.
                            </td>
                          </tr>
                        ) : (
                          studentAttendance
                            .filter((record) => {
                              const d = new Date(record.date);
                              const matchMonth =
                                attendanceFilterMonth === "All" ||
                                d.getMonth() ===
                                  parseInt(attendanceFilterMonth);

                              let matchDate = true;
                              if (attendanceFilterDate) {
                                const selectedDate = new Date(
                                  attendanceFilterDate,
                                );
                                matchDate =
                                  d.getFullYear() ===
                                    selectedDate.getFullYear() &&
                                  d.getMonth() === selectedDate.getMonth() &&
                                  d.getDate() === selectedDate.getDate();
                              }
                              return matchMonth && matchDate;
                            })
                            .sort((a, b) => new Date(b.date) - new Date(a.date))
                            .map((record) => (
                              <tr key={record._id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm">
                                  {new Date(record.date).toLocaleDateString(
                                    undefined,
                                    {
                                      weekday: "short",
                                      year: "numeric",
                                      month: "short",
                                      day: "numeric",
                                    },
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <span
                                    className={`px-2 py-1 rounded-full text-[10px] font-bold ${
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
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={() => setIsViewModalOpen(false)}
                      className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {/* Edit Student Modal */}
        {isEditStudentModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsEditStudentModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold mb-6">Edit Student Profile</h2>

              <form onSubmit={handleUpdateStudent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editStudentFormData.name}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          name: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* Father's Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Father's Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editStudentFormData.fatherName}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          fatherName: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* Email (Read Only usually, but editable here) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={editStudentFormData.email}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          email: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={editStudentFormData.phone}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          phone: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* CNIC */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CNIC
                    </label>
                    <input
                      type="text"
                      required
                      value={editStudentFormData.cnic}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          cnic: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>

                  {/* Course (Editable) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course
                    </label>
                    <select
                      value={editStudentFormData.course}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          course: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white"
                    >
                      <option value="">Select Course</option>
                      {Array.isArray(courses) &&
                        courses.map((course) => (
                          <option key={course._id} value={course.title}>
                            {course.title}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={editStudentFormData.status}
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          status: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Completed">Completed</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>

                  {/* Image Upload */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Update Profile Picture
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setEditStudentFormData({
                          ...editStudentFormData,
                          image: e.target.files[0],
                        })
                      }
                      className="w-full px-4 py-2 rounded-lg border border-gray-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsEditStudentModalOpen(false)}
                    className="px-4 py-2 text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* Manage Students Modal */}
        {isManageStudentsModalOpen && selectedParentForManagement && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setIsManageStudentsModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold mb-2">Manage Student Links</h2>
              <p className="text-gray-500 mb-6">
                Parent: {selectedParentForManagement.name}
              </p>

              {/* Linked Students List */}
              <h3 className="font-bold text-gray-700 mb-3">Linked Students</h3>
              <div className="space-y-2 mb-8">
                {selectedParentForManagement.students &&
                selectedParentForManagement.students.length > 0 ? (
                  selectedParentForManagement.students.map((student) => (
                    <div
                      key={student._id}
                      className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100"
                    >
                      <div>
                        <p className="font-bold text-gray-800">
                          {student.name}
                        </p>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </div>
                      <button
                        onClick={() =>
                          handleUnlinkStudent(
                            selectedParentForManagement._id,
                            student._id,
                          )
                        }
                        className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                        title="Unlink Student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic text-sm">
                    No students currently linked.
                  </p>
                )}
              </div>

              <div className="border-t border-gray-100 my-6"></div>

              {/* Link New Student */}
              <h3 className="font-bold text-gray-700 mb-3">Link New Student</h3>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search students by name or email..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-primary"
                  value={studentSearchQuery}
                  onChange={(e) => setStudentSearchQuery(e.target.value)}
                />
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2">
                {students
                  .filter((s) => {
                    // Filter by search query
                    const matchesSearch =
                      s.name
                        .toLowerCase()
                        .includes(studentSearchQuery.toLowerCase()) ||
                      s.email
                        .toLowerCase()
                        .includes(studentSearchQuery.toLowerCase());
                    // Exclude already linked
                    // Need to handle if students are objects or IDs in the parent object
                    // The backend populate ensures they are objects
                    const isAlreadyLinked =
                      selectedParentForManagement.students.some(
                        (linked) => linked._id === s._id,
                      );
                    return matchesSearch && !isAlreadyLinked;
                  })
                  .slice(0, 50) // Limit results
                  .map((student) => (
                    <div
                      key={student._id}
                      className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg border border-transparent hover:border-gray-100 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {student.name}
                        </p>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </div>
                      <button
                        onClick={() =>
                          handleLinkStudent(
                            selectedParentForManagement._id,
                            student._id,
                          )
                        }
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors"
                      >
                        Link
                      </button>
                    </div>
                  ))}
                {studentSearchQuery &&
                  students.filter(
                    (s) =>
                      s.name
                        .toLowerCase()
                        .includes(studentSearchQuery.toLowerCase()) ||
                      s.email
                        .toLowerCase()
                        .includes(studentSearchQuery.toLowerCase()),
                  ).length === 0 && (
                    <p className="text-center text-gray-400 text-sm py-2">
                      No matching students found.
                    </p>
                  )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
