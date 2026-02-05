import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Video,
  ExternalLink,
  MapPin,
  User,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const LiveClassSchedule = () => {
  const { user } = useAuth();
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // For students, fetch based on their enrolled course
  const fetchLiveClasses = async () => {
    try {
      let courseId = user.courseId; // Try direct ID first

      if (!courseId) {
        // Fetch full profile to get ID from enrolledCourses
        const studentId =
          user.studentId ||
          user.referenceId?._id ||
          user.referenceId ||
          user._id;
        const profileRes = await api.get(`/students/${studentId}`);
        const profile = profileRes.data;

        if (profile.enrolledCourses && profile.enrolledCourses.length > 0) {
          courseId = profile.enrolledCourses[0].courseId;
        } else {
          courseId = profile.course; // Fallback to title string
        }
      }

      if (courseId) {
        const res = await api.get(`/live-classes/course/${courseId}`);
        setLiveClasses(res.data);
      } else {
        const res = await api.get("/live-classes/course/all");
        setLiveClasses(res.data);
      }
    } catch (err) {
      console.error("Error fetching live classes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveClasses();
  }, [user]);

  if (loading)
    return <div className="p-8 text-center">Loading Schedule...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl font-black text-gray-900 mb-2">
            Live Class Schedule
          </h1>
          <p className="text-gray-500 font-medium">
            Connect with your instructors and peers in real-time sessions.
          </p>
        </div>

        {liveClasses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">
              No Sessions Scheduled
            </h2>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              There are no live classes scheduled for your courses at the
              moment. Keep an eye on your notifications!
            </p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 px-8 py-3 bg-secondary text-white font-bold rounded-2xl hover:bg-secondary/90 transition-all shadow-lg shadow-secondary/20"
            >
              Browse Courses <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {liveClasses.map((session) => {
              const isLive = session.status === "Live";
              const date = new Date(session.startTime);

              return (
                <div
                  key={session._id}
                  className={`bg-white rounded-3xl p-6 sm:p-8 shadow-xl border-l-8 transition-all hover:translate-x-1 ${isLive ? "border-l-green-500 shadow-green-100" : "border-l-secondary shadow-blue-100"}`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isLive ? "bg-green-100 text-green-600 animate-pulse" : "bg-blue-100 text-blue-600"}`}
                        >
                          {session.status}
                        </span>
                        <span className="text-gray-400 text-xs font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3" />{" "}
                          {session.meetingPlatform}
                        </span>
                      </div>

                      <h2 className="text-2xl font-black text-gray-900 mb-2">
                        {session.title}
                      </h2>
                      <p className="text-gray-600 text-sm mb-6 max-w-2xl">
                        {session.description}
                      </p>

                      <div className="flex flex-wrap gap-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase font-black text-gray-400 tracking-tighter">
                              Date
                            </p>
                            <p className="text-sm font-bold text-gray-700">
                              {date.toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                            <Clock className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase font-black text-gray-400 tracking-tighter">
                              Time & Duration
                            </p>
                            <p className="text-sm font-bold text-gray-700">
                              {date.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}{" "}
                              • {session.duration} mins
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase font-black text-gray-400 tracking-tighter">
                              Instructor
                            </p>
                            <p className="text-sm font-bold text-gray-700">
                              {session.teacher?.name || "Assigned Instructor"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <a
                        href={session.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-3 px-10 py-4 font-black rounded-2xl transition-all shadow-xl ${
                          isLive
                            ? "bg-green-500 text-white hover:bg-green-600 shadow-green-200"
                            : "bg-white text-gray-400 border-2 border-gray-100 hover:border-secondary hover:text-secondary"
                        }`}
                      >
                        <Video className="w-5 h-5" />
                        {isLive ? "Join Now" : "Join Link"}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Support Alert */}
        <div className="mt-12 bg-blue-50/50 rounded-3xl p-6 border border-blue-100 flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-blue-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h4 className="font-black text-blue-900 mb-1">
              Having trouble joining?
            </h4>
            <p className="text-blue-700/80 leading-relaxed font-medium">
              Ensure you are logged into your registered institute email account
              if the class is hosted on Google Meet. Contact support if the link
              is not active at the scheduled time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveClassSchedule;
