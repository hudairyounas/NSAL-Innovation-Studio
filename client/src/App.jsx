import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Admission from "./pages/Admission";
import Contact from "./pages/Contact";
import Login from "./pages/Login"; // Unified Login
import Dashboard from "./pages/Dashboard"; // Smart Dashboard Router
import AdminDashboard from "./pages/admin/Dashboard";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard"; // NEW
import ParentDashboard from "./pages/ParentDashboard"; // NEW
import ParentLogin from "./pages/ParentLogin";
import ParentRegister from "./pages/ParentRegister";
import RegisterMinorStudent from "./pages/RegisterMinorStudent";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import IssueCertificate from "./pages/admin/IssueCertificate";
import ManageCertificates from "./pages/admin/ManageCertificates";
import MarkAttendance from "./pages/admin/MarkAttendance";
import AttendanceAnalytics from "./pages/admin/AttendanceAnalytics";
import StudentCertificates from "./pages/StudentCertificates";
import StudentFees from "./pages/StudentFees";
import StudentAttendance from "./pages/StudentAttendance";
import VerifyCertificate from "./pages/VerifyCertificate";
import ManageCourses from "./pages/admin/ManageCourses";
import ManageFees from "./pages/admin/ManageFees";
import NotificationsPage from "./pages/NotificationsPage";
import CoursePlayer from "./pages/CoursePlayer";
import LiveClassSchedule from "./pages/LiveClassSchedule";
import TeacherClassManager from "./pages/TeacherClassManager";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/:id" element={<CourseDetail />} />
              <Route path="/admission" element={<Admission />} />
              <Route path="/contact" element={<Contact />} />

              {/* Public Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />

              {/* Universal Dashboard - Auto-redirects based on role */}
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Legacy Redirects */}
              <Route
                path="/admin/login"
                element={<Navigate to="/login" replace />}
              />
              <Route
                path="/student/login"
                element={<Navigate to="/login" replace />}
              />

              {/* Parent Auth Routes */}
              <Route
                path="/parent/login"
                element={
                  <PublicRoute>
                    <ParentLogin />
                  </PublicRoute>
                }
              />
              <Route
                path="/parent/register"
                element={
                  <PublicRoute>
                    <ParentRegister />
                  </PublicRoute>
                }
              />

              <Route
                path="/forgot-password"
                element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                }
              />
              <Route
                path="/reset-password"
                element={
                  <PublicRoute>
                    <ResetPassword />
                  </PublicRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/issue-certificate"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <IssueCertificate />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/certificates"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <ManageCertificates />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/attendance/mark"
                element={
                  <ProtectedRoute roles={["admin", "teacher"]}>
                    <MarkAttendance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/attendance/analytics"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <AttendanceAnalytics />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/courses"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <ManageCourses />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/fees"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <ManageFees />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Routes */}
              <Route
                path="/teacher/dashboard"
                element={
                  <ProtectedRoute roles={["teacher"]}>
                    <TeacherDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/classes"
                element={
                  <ProtectedRoute roles={["teacher", "admin"]}>
                    <TeacherClassManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/attendance"
                element={
                  <ProtectedRoute roles={["teacher", "admin"]}>
                    <MarkAttendance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/online-content"
                element={
                  <ProtectedRoute roles={["teacher", "admin"]}>
                    <TeacherClassManager />
                  </ProtectedRoute>
                }
              />

              {/* Student Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute roles={["student"]}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/certificates"
                element={
                  <ProtectedRoute roles={["student"]}>
                    <StudentCertificates />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/attendance"
                element={
                  <ProtectedRoute roles={["student"]}>
                    <StudentAttendance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/fees"
                element={
                  <ProtectedRoute roles={["student"]}>
                    <StudentFees />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/course/:id/player"
                element={
                  <ProtectedRoute roles={["student", "teacher", "admin"]}>
                    <CoursePlayer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/live-classes"
                element={
                  <ProtectedRoute roles={["student"]}>
                    <LiveClassSchedule />
                  </ProtectedRoute>
                }
              />

              {/* Parent Routes */}
              <Route
                path="/parent/dashboard"
                element={
                  <ProtectedRoute roles={["parent"]}>
                    <ParentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/parent/register-student"
                element={
                  <ProtectedRoute roles={["parent"]}>
                    <RegisterMinorStudent />
                  </ProtectedRoute>
                }
              />

              {/* Parent Routes */}
              <Route
                path="/parent/dashboard"
                element={
                  <ProtectedRoute roles={["parent"]}>
                    <ParentDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/notifications"
                element={
                  <ProtectedRoute
                    roles={["student", "parent", "admin", "teacher"]}
                  >
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="/verify/:id" element={<VerifyCertificate />} />
              <Route path="/verify" element={<VerifyCertificate />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {/* Footer will go here */}
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
