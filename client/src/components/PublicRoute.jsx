import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user) {
    // If already logged in, redirect to their respective dashboard
    const dashboardMap = {
      admin: "/admin/dashboard",
      teacher: "/teacher/dashboard",
      student: "/student/dashboard",
      parent: "/parent/dashboard",
    };
    return <Navigate to={dashboardMap[user.role] || "/"} replace />;
  }

  return children;
};

export default PublicRoute;
