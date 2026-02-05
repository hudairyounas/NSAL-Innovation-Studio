import React, { useState, useEffect } from "react";
import {
  Bell,
  Clock,
  CheckCircle,
  Info,
  AlertTriangle,
  Check,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Error marking all as read:", err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "attendance":
        return <Clock className="w-5 h-5 text-blue-500" />;
      case "fee":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "class":
        return <Info className="w-5 h-5 text-purple-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-secondary mb-2">
              <Link
                to="/"
                className="p-1 hover:bg-white rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <span className="text-sm font-bold uppercase tracking-wider">
                Dashboard
              </span>
            </div>
            <h1 className="text-3xl font-black text-gray-900">
              Notification History
            </h1>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={markAllAsRead}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" /> Mark All Read
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 overflow-hidden border border-gray-100">
          {loading ? (
            <div className="p-20 text-center">
              <div className="w-12 h-12 border-4 border-secondary/20 border-t-secondary rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-500 font-medium">
                Loading your notifications...
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-20 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bell className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                All Caught Up!
              </h3>
              <p className="text-gray-500">
                You don't have any notifications at the moment.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {notifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() => !notif.isRead && markAsRead(notif._id)}
                  className={`p-6 flex gap-6 transition-all cursor-pointer hover:bg-gray-50/50 ${!notif.isRead ? "bg-secondary/[0.02]" : ""}`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${!notif.isRead ? "bg-white shadow-md" : "bg-gray-100 opacity-60"}`}
                  >
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4
                        className={`text-lg ${!notif.isRead ? "font-black text-gray-900" : "font-bold text-gray-600"}`}
                      >
                        {notif.title}
                      </h4>
                      <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
                        {new Date(notif.createdAt).toLocaleDateString()} at{" "}
                        {new Date(notif.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p
                      className={`text-base leading-relaxed ${!notif.isRead ? "text-gray-700 font-medium" : "text-gray-500"}`}
                    >
                      {notif.message}
                    </p>
                    {!notif.isRead && (
                      <div className="mt-4 flex items-center gap-2">
                        <span className="px-3 py-1 bg-secondary/10 text-secondary text-[10px] font-black uppercase tracking-tighter rounded-full">
                          New Message
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
