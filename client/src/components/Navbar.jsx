import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  GraduationCap,
  User,
  BookOpen,
  Award,
  DollarSign,
  Calendar,
  Users,
  UserPlus,
  FileText,
  Settings,
  Activity,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import getImageUrl from "../utils/imageUrl";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Role-based navigation menus
  const menuConfigs = {
    public: [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
      { name: "Courses", path: "/courses" },
      { name: "Verify Certificate", path: "/verify" },
      { name: "Contact", path: "/contact" },
    ],
    admin: [
      { name: "Dashboard", path: "/admin/dashboard", icon: Settings },
      { name: "Courses", path: "/admin/courses", icon: BookOpen },
      { name: "Certificates", path: "/admin/certificates", icon: Award },
      { name: "Attendance", path: "/admin/attendance", icon: Calendar },
      { name: "Fees", path: "/admin/fees", icon: DollarSign },
    ],
    teacher: [
      { name: "Dashboard", path: "/teacher/dashboard", icon: Settings },
      { name: "Classes", path: "/teacher/classes", icon: BookOpen },
      { name: "Attendance", path: "/teacher/attendance", icon: Calendar },
      {
        name: "Online Classes",
        path: "/teacher/online-content",
        icon: FileText,
      },
    ],
    student: [
      { name: "Dashboard", path: "/student/dashboard", icon: Settings },
      { name: "Courses", path: "/courses", icon: BookOpen },
      { name: "Live Classes", path: "/student/live-classes", icon: Calendar },
      { name: "Certificates", path: "/student/certificates", icon: Award },
      { name: "Attendance", path: "/student/attendance", icon: Calendar },
      { name: "Fees", path: "/student/fees", icon: DollarSign },
    ],
    parent: [
      { name: "Dashboard", path: "/parent/dashboard", icon: Settings },
      { name: "My Students", path: "/parent/dashboard", icon: Users },
      { name: "Student Progress", path: "/parent/dashboard", icon: Activity },
      {
        name: "Register Student",
        path: "/parent/register-student",
        icon: UserPlus,
      },
    ],
  };

  const currentMenu =
    isAuthenticated && user?.role
      ? menuConfigs[user.role] || menuConfigs.public
      : menuConfigs.public;

  const getDashboardPath = () => {
    if (!user) return "/login";
    return `/${user.role}/dashboard`;
  };

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-secondary p-2 rounded-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-primary leading-none">
                NSAL
              </span>
              <span className="text-xs font-medium text-gray-500 tracking-widest">
                INNOVATION STUDIO
              </span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {currentMenu.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    isActive(link.path)
                      ? "text-secondary"
                      : "text-gray-600 hover:text-secondary"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {link.name}
                </Link>
              );
            })}

            {isAuthenticated ? (
              <div className="flex items-center gap-3 ml-2 pl-4 border-l border-gray-200">
                <NotificationBell />
                <Link
                  to={getDashboardPath()}
                  className="w-9 h-9 rounded-full overflow-hidden border-2 border-gray-200 hover:border-secondary transition-all"
                  title={`${user?.name || "User"} - ${user?.role} Portal`}
                >
                  {user.image ||
                  (user.referenceId && user.referenceId.image) ? (
                    <img
                      src={getImageUrl(user.image || user.referenceId.image)}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                      {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 ml-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-600 hover:text-secondary transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/admission"
                  className="px-4 py-2 bg-secondary text-white text-sm font-medium rounded-lg hover:bg-secondary/90 transition-all shadow-md hover:shadow-lg"
                >
                  Student Admission
                </Link>
                <Link
                  to="/parent/register"
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all"
                >
                  Parent Registration
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {isOpen ? (
              <X className="w-6 h-6 text-gray-600" />
            ) : (
              <Menu className="w-6 h-6 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden shadow-lg"
          >
            <div className="px-4 py-6 space-y-3">
              {currentMenu.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(link.path)
                        ? "bg-secondary/10 text-secondary font-semibold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {Icon && <Icon className="w-5 h-5" />}
                    <span className="text-base">{link.name}</span>
                  </Link>
                );
              })}

              {isAuthenticated ? (
                <>
                  <div className="border-t border-gray-200 pt-4 mt-4">
                    <Link
                      to={getDashboardPath()}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg"
                    >
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-gray-200">
                        {user?.image ||
                        (user?.referenceId && user.referenceId.image) ? (
                          <img
                            src={getImageUrl(
                              user.image || user.referenceId.image,
                            )}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {user?.name || user?.username || "Account"}
                        </p>
                        <p className="text-xs text-secondary capitalize">
                          {user?.role} Portal
                        </p>
                      </div>
                    </Link>
                  </div>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="w-full px-4 py-3 text-center text-red-500 font-medium hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="block w-full text-center px-4 py-3 border-2 border-secondary text-secondary font-medium rounded-lg hover:bg-secondary/5 transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    to="/admission"
                    onClick={() => setIsOpen(false)}
                    className="block w-full text-center px-4 py-3 bg-secondary text-white font-medium rounded-lg hover:bg-secondary/90 transition-all"
                  >
                    Student Admission
                  </Link>
                  <Link
                    to="/parent/register"
                    onClick={() => setIsOpen(false)}
                    className="block w-full text-center px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all"
                  >
                    Parent Registration
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
