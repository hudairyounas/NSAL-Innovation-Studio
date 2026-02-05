import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Play,
  Lock,
  CheckCircle,
  MessageSquare,
  FileText,
  ChevronRight,
  ChevronLeft,
  Send,
  Reply,
  User,
  Clock,
  Download,
  BookOpen,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CoursePlayer = () => {
  const { id } = useParams(); // Course ID
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [activeLecture, setActiveLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessStatus, setAccessStatus] = useState("Checking...");
  const [activeTab, setActiveTab] = useState("qa"); // qa, assignments, resources

  // Q&A State
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");

  const fetchCourseData = async () => {
    try {
      const courseRes = await api.get(`/courses/${id}`);
      setCourse(courseRes.data);

      const lecturesRes = await api.get(`/online-lectures/course/${id}`);
      setLectures(lecturesRes.data.lectures);
      setAccessStatus(lecturesRes.data.accessStatus);

      if (lecturesRes.data.lectures.length > 0) {
        setActiveLecture(lecturesRes.data.lectures[0]);
      }
    } catch (err) {
      console.error("Error fetching course data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async (lectureId) => {
    try {
      const res = await api.get(`/online-questions/lecture/${lectureId}`);
      setQuestions(res.data);
    } catch (err) {
      console.error("Error fetching questions:", err);
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  useEffect(() => {
    if (activeLecture) {
      fetchQuestions(activeLecture._id);
    }
  }, [activeLecture]);

  const handleLectureClick = async (lecture) => {
    if (lecture.order > 3 && accessStatus === "Limited Access") {
      alert("This lecture is locked. Please clear your fees for full access.");
      return;
    }
    setActiveLecture(lecture);
  };

  const markCompleted = async () => {
    if (!activeLecture) return;
    try {
      await api.post(`/online-lectures/${activeLecture._id}/complete`);
      // Update local state if needed
    } catch (err) {
      console.error("Error marking as completed:", err);
    }
  };

  const handlePostQuestion = async (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    try {
      const res = await api.post("/online-questions", {
        lecture: activeLecture._id,
        content: newQuestion,
      });
      setQuestions([res.data, ...questions]);
      setNewQuestion("");
    } catch (err) {
      console.error("Error posting question:", err);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    try {
      const res = await api.post("/online-questions", {
        lecture: activeLecture._id,
        content: replyContent,
        parentQuestion: replyTo,
      });

      setQuestions(
        questions.map((q) =>
          q._id === replyTo
            ? { ...q, replies: [...(q.replies || []), res.data] }
            : q,
        ),
      );

      setReplyTo(null);
      setReplyContent("");
    } catch (err) {
      console.error("Error posting reply:", err);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading Course...
      </div>
    );
  if (!course)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Course not found.
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pt-20">
      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Main Player Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="max-w-5xl mx-auto">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
              <Link
                to="/courses"
                className="hover:text-secondary transition-colors text-primary font-bold"
              >
                Courses
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span className="font-medium truncate">{course.title}</span>
            </div>

            {/* Video Player Card */}
            <div className="bg-black rounded-2xl shadow-2xl overflow-hidden aspect-video relative group mb-6">
              {activeLecture ? (
                <iframe
                  className="w-full h-full"
                  src={
                    activeLecture.videoSource === "youtube"
                      ? `https://www.youtube.com/embed/${activeLecture.videoUrl.split("v=")[1]}`
                      : activeLecture.videoUrl
                  }
                  title={activeLecture.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white p-8 text-center">
                  <Play className="w-16 h-16 text-secondary mb-4 opacity-50" />
                  <p className="text-xl font-bold">
                    Select a lecture to start learning
                  </p>
                </div>
              )}
            </div>

            {/* Lecture Info & Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                <h1 className="text-2xl font-black text-gray-900 mb-1">
                  {activeLecture?.title || "Welcome to the Course"}
                </h1>
                <p className="text-gray-500 text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4" />{" "}
                  {activeLecture?.duration || "N/A"} • Lecture{" "}
                  {activeLecture?.order || 0}
                </p>
              </div>
              <button
                onClick={markCompleted}
                className="px-6 py-2.5 bg-green-500 text-white font-bold rounded-xl hover:bg-green-600 transition-all flex items-center gap-2 shadow-lg shadow-green-200"
              >
                <CheckCircle className="w-5 h-5" /> Mark as Completed
              </button>
            </div>

            {/* Tabs (Q&A, Resources, etc) */}
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 mb-10">
              <div className="flex border-b border-gray-50 px-6">
                {[
                  { id: "qa", label: "Q&A", icon: MessageSquare },
                  { id: "assignments", label: "Assignments", icon: FileText },
                  { id: "resources", label: "Resources", icon: Download },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-6 py-4 flex items-center gap-2 text-sm font-bold transition-all border-b-2 ${
                      activeTab === tab.id
                        ? "border-secondary text-secondary"
                        : "border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {activeTab === "qa" && (
                  <div className="space-y-8">
                    {/* Ask Question */}
                    <form onSubmit={handlePostQuestion} className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-secondary" />
                      </div>
                      <div className="flex-1 relative">
                        <textarea
                          placeholder="Ask a question about this lecture..."
                          className="w-full px-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-secondary transition-all outline-none rounded-2xl resize-none text-sm"
                          rows="2"
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                        ></textarea>
                        <button
                          type="submit"
                          className="absolute right-3 bottom-3 p-1.5 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-all shadow-md"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>

                    {/* Questions List */}
                    <div className="space-y-6">
                      {questions.length === 0 ? (
                        <p className="text-center text-gray-400 py-10">
                          No questions yet. Be the first to ask!
                        </p>
                      ) : (
                        questions.map((q) => (
                          <div key={q._id} className="group">
                            <div className="flex gap-4 mb-4">
                              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 font-bold text-gray-400">
                                {q.user?.name?.charAt(0) || "U"}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-bold text-sm text-gray-900">
                                    {q.user?.name}
                                  </span>
                                  <span className="px-1.5 py-0.5 bg-gray-100 text-[10px] font-bold text-gray-500 rounded uppercase tracking-tighter">
                                    {q.userModel}
                                  </span>
                                  <span className="text-[10px] text-gray-400">
                                    {new Date(q.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 leading-relaxed mb-3">
                                  {q.content}
                                </p>
                                <button
                                  onClick={() => setReplyTo(q._id)}
                                  className="text-[11px] font-bold text-secondary hover:underline flex items-center gap-1"
                                >
                                  <Reply className="w-3 h-3" /> Reply
                                </button>
                              </div>
                            </div>

                            {/* Replies */}
                            {q.replies && q.replies.length > 0 && (
                              <div className="ml-14 space-y-4 border-l-2 border-gray-50 pl-6 mt-4">
                                {q.replies.map((reply) => (
                                  <div key={reply._id} className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 text-xs font-bold text-gray-400">
                                      {reply.user?.name?.charAt(0) || "U"}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2 mb-0.5">
                                        <span className="font-bold text-xs text-gray-900">
                                          {reply.user?.name}
                                        </span>
                                        <span className="px-1 py-0.5 bg-secondary/10 text-[9px] font-bold text-secondary rounded uppercase">
                                          {reply.userModel}
                                        </span>
                                      </div>
                                      <p className="text-xs text-gray-500 leading-relaxed">
                                        {reply.content}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Reply Form */}
                            {replyTo === q._id && (
                              <form
                                onSubmit={handleReply}
                                className="ml-14 mt-4 flex gap-2"
                              >
                                <input
                                  autoFocus
                                  className="flex-1 px-3 py-2 bg-gray-50 border border-secondary text-xs rounded-xl outline-none"
                                  placeholder="Write a reply..."
                                  value={replyContent}
                                  onChange={(e) =>
                                    setReplyContent(e.target.value)
                                  }
                                />
                                <button
                                  type="submit"
                                  className="px-3 py-2 bg-secondary text-white rounded-xl text-xs font-bold"
                                >
                                  Post
                                </button>
                                <button
                                  onClick={() => setReplyTo(null)}
                                  className="text-xs text-gray-400 hover:text-red-500 font-bold"
                                >
                                  Cancel
                                </button>
                              </form>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {activeTab === "assignments" && (
                  <div className="py-10 text-center text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-10" />
                    <p>Assignments for this lecture will appear here.</p>
                  </div>
                )}

                {activeTab === "resources" && (
                  <div className="py-10 text-center text-gray-400">
                    <Download className="w-12 h-12 mx-auto mb-2 opacity-10" />
                    <p>Downloadable lecture notes and resources.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Lectures List */}
        <div className="w-full lg:w-96 bg-white border-l border-gray-100 flex flex-col shadow-2xl z-10">
          <div className="p-6 border-b border-gray-50 bg-gray-50/30">
            <h2 className="font-black text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-secondary" /> Course Content
            </h2>
            {accessStatus === "Limited Access" && (
              <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-start gap-2 border border-amber-100">
                <Lock className="w-3.5 h-3.5 text-amber-500 mt-0.5" />
                <p className="text-[10px] text-amber-700 font-medium leading-tight">
                  You are in free trial mode. Some lectures are locked until fee
                  payment.
                </p>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {lectures.map((lec, index) => {
              const isLocked =
                lec.order > 3 && accessStatus === "Limited Access";
              const isActive = activeLecture?._id === lec._id;

              return (
                <button
                  key={lec._id}
                  onClick={() => handleLectureClick(lec)}
                  className={`w-full p-4 flex gap-4 transition-all border-b border-gray-50 text-left hover:bg-gray-50 group ${isActive ? "bg-secondary/5 border-l-4 border-l-secondary" : ""}`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm transition-all ${isActive ? "bg-secondary text-white" : "bg-gray-100 text-gray-400 group-hover:bg-white group-hover:shadow-sm"}`}
                  >
                    {isLocked ? <Lock className="w-4 h-4" /> : index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm mb-0.5 truncate ${isActive ? "font-black text-gray-900" : "font-bold text-gray-600"}`}
                    >
                      {lec.title}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {lec.duration || "N/A"}
                      </span>
                      {lec.isFree && !isLocked && (
                        <span className="text-[9px] font-black uppercase text-green-500 bg-green-50 px-1 py-0.5 rounded">
                          Free
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;
