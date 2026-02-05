import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    try {
      if (localStorage.getItem("token")) {
        await api.post("/auth/logout");
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("studentToken");
      setUser(null);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (token) {
        try {
          // Verify token and get user info from /me endpoint
          const res = await api.get("/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });

          setUser({
            ...res.data,
            token,
          });
        } catch (error) {
          console.error("Auth check failed:", error);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = (data) => {
    localStorage.setItem("token", data.token);
    setUser({
      ...data.user,
      token: data.token,
    });
  };

  const loginStudent = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("studentToken", data.token);
    setUser({
      ...data,
      role: "student",
      referenceId: data.studentId,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        role: user?.role || null,
        login,
        loginStudent,
        logout,
        loading,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
