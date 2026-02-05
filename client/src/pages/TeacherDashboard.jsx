import React from "react";
import { useAuth } from "../context/AuthContext";

const TeacherDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 pt-24 pb-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-3xl font-bold text-primary mb-6">
          Teacher Profile
        </h1>
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center text-4xl overflow-hidden">
            {user?.image ? (
              <img src={user.image} alt={user.name} />
            ) : (
              <span>👨‍🏫</span>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="text-xl font-medium">{user?.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="text-xl font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Role</p>
              <p className="text-xl font-medium capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
