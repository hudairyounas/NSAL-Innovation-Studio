import React, { useState, useEffect } from "react";
import {
  Plus,
  Video,
  FileText,
  Upload,
  Trash2,
  Edit,
  ChevronRight,
  BookOpen,
  Clock,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";

const TeacherClassManager = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showLectureModal, setShowLectureModal] = useState(false);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // { type, data }

  const [lectureForm, setLectureForm] = useState({
    title: "",
    description: "",
    videoSource: "youtube",
    videoUrl: "",
    order: 1,
    duration: "",
  });

  const [liveForm, setLiveForm] = useState({
    title: "",
    description: "",
    startTime: "",
    duration: 60,
    meetingLink: "",
    meetingPlatform: "Google Meet",
  });

  const fetchData = async () => {
    try {
      const res = await api.get("/courses"); // Assuming this gets teacher's courses or all
      setCourses(res.data);
      if (res.data.length > 0 && !selectedCourse) {
        setSelectedCourse(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContent = async (courseId) => {
    try {
      const lecRes = await api.get(`/online-lectures/course/${courseId}`);
      setLectures(lecRes.data.lectures);

      const liveRes = await api.get(`/live-classes/course/${courseId}`);
      setLiveClasses(liveRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchContent(selectedCourse._id);
    }
  }, [selectedCourse]);

  const handleAddLecture = async (e) => {
    e.preventDefault();
    try {
      if (editingItem && editingItem.type === "lecture") {
        await api.put(`/online-lectures/${editingItem.data._id}`, {
          ...lectureForm,
        });
      } else {
        await api.post("/online-lectures", {
          ...lectureForm,
          course: selectedCourse._id || selectedCourse.id || selectedCourse,
        });
      }
      setShowLectureModal(false);
      setEditingItem(null);
      fetchContent(selectedCourse._id);
      setLectureForm({
        title: "",
        description: "",
        videoSource: "youtube",
        videoUrl: "",
        order: lectures.length + 1,
        duration: "",
      });
    } catch (err) {
      alert("Error saving lecture");
    }
  };

  const handleDeleteLecture = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lecture?"))
      return;
    try {
      await api.delete(`/online-lectures/${id}`);
      fetchContent(selectedCourse._id);
    } catch (err) {
      alert("Error deleting lecture");
    }
  };

  const handleAddLive = async (e) => {
    e.preventDefault();
    try {
      if (editingItem && editingItem.type === "live") {
        await api.put(`/live-classes/${editingItem.data._id}`, {
          ...liveForm,
        });
      } else {
        await api.post("/live-classes", {
          ...liveForm,
          course: selectedCourse._id || selectedCourse.id || selectedCourse,
        });
      }
      setShowLiveModal(false);
      setEditingItem(null);
      fetchContent(selectedCourse._id);
    } catch (err) {
      alert("Error saving class");
    }
  };

  const handleDeleteLive = async (id) => {
    if (!window.confirm("Are you sure you want to delete this live class?"))
      return;
    try {
      await api.delete(`/live-classes/${id}`);
      fetchContent(selectedCourse._id);
    } catch (err) {
      alert("Error deleting class");
    }
  };

  const openEditLecture = (lec) => {
    setEditingItem({ type: "lecture", data: lec });
    setLectureForm({
      title: lec.title,
      description: lec.description || "",
      videoSource: lec.videoSource || "youtube",
      videoUrl: lec.videoUrl || "",
      order: lec.order,
      duration: lec.duration || "",
    });
    setShowLectureModal(true);
  };

  const openEditLive = (session) => {
    setEditingItem({ type: "live", data: session });
    setLiveForm({
      title: session.title,
      description: session.description || "",
      startTime: new Date(session.startTime).toISOString().slice(0, 16),
      duration: session.duration || 60,
      meetingLink: session.meetingLink || "",
      meetingPlatform: session.meetingPlatform || "Google Meet",
    });
    setShowLiveModal(true);
  };

  if (loading)
    return (
      <div className="pt-32 text-center">Loading Instructor Portal...</div>
    );

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">
              Instructor Content Portal
            </h1>
            <p className="text-gray-500 font-medium">
              Manage your recorded lectures and live sessions.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLectureModal(true)}
              className="px-6 py-3 bg-white text-gray-700 font-bold rounded-2xl border-2 border-gray-100 hover:border-secondary hover:text-secondary transition-all flex items-center gap-2 shadow-sm"
            >
              <Upload className="w-5 h-5" /> Add Lecture
            </button>
            <button
              onClick={() => setShowLiveModal(true)}
              className="px-6 py-3 bg-secondary text-white font-bold rounded-2xl hover:bg-secondary/90 transition-all flex items-center gap-2 shadow-lg shadow-secondary/20"
            >
              <Video className="w-5 h-5" /> Schedule Live
            </button>
          </div>
        </div>

        {/* Course Selector */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-10">
          {courses.map((course) => (
            <button
              key={course._id}
              onClick={() => setSelectedCourse(course)}
              className={`p-4 rounded-3xl text-sm font-black transition-all border-2 ${
                selectedCourse?._id === course._id
                  ? "bg-secondary text-white border-secondary"
                  : "bg-white text-gray-400 border-gray-50 hover:border-gray-200"
              }`}
            >
              <span className="line-clamp-1">{course.title}</span>
            </button>
          ))}
        </div>

        {selectedCourse ? (
          <div className="grid lg:grid-cols-2 gap-10">
            {/* Lectures Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-secondary" /> Recorded
                  Lectures
                </h2>
                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                  {lectures.length} Total
                </span>
              </div>
              <div className="space-y-4">
                {lectures.map((lec, idx) => (
                  <div
                    key={lec._id}
                    className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center font-black text-gray-400">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{lec.title}</h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                          {lec.videoSource} • {lec.duration || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditLecture(lec)}
                        className="p-2 text-gray-300 hover:text-secondary transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteLecture(lec._id)}
                        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Classes Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <Video className="w-5 h-5 text-green-500" /> Live Sessions
                </h2>
                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                  {liveClasses.length} Scheduled
                </span>
              </div>
              <div className="space-y-4">
                {liveClasses.map((session) => (
                  <div
                    key={session._id}
                    className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${session.status === "Live" ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"}`}
                        >
                          {session.status}
                        </span>
                        <h4 className="font-bold text-gray-900 mt-1">
                          {session.title}
                        </h4>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditLive(session)}
                          className="p-2 text-gray-300 hover:text-secondary"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteLive(session._id)}
                          className="p-2 text-gray-300 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-gray-400 font-bold">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />{" "}
                          {new Date(session.startTime).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Video className="w-3.5 h-3.5" />{" "}
                          {session.meetingPlatform}
                        </span>
                      </div>
                      <a
                        href={session.meetingLink}
                        target="_blank"
                        className="text-secondary text-xs font-black hover:underline px-3 py-1 bg-secondary/5 rounded-lg"
                      >
                        Meeting Link
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl shadow-xl">
            <BookOpen className="w-20 h-20 text-gray-100 mx-auto mb-4" />
            <p className="text-gray-400 font-bold">
              Select a course to manage its content.
            </p>
          </div>
        )}
      </div>

      {/* Add Lecture Modal (Simplified) */}
      {showLectureModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-xl p-8 sm:p-12 overflow-hidden relative shadow-2xl">
            <h2 className="text-3xl font-black text-gray-900 mb-8">
              {editingItem ? "Edit Lecture" : "Add New Lecture"}
            </h2>
            <form onSubmit={handleAddLecture} className="space-y-6">
              <input
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                placeholder="Lecture Title"
                value={lectureForm.title}
                onChange={(e) =>
                  setLectureForm({ ...lectureForm, title: e.target.value })
                }
                required
              />
              <textarea
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold resize-none"
                placeholder="Description"
                rows="3"
                value={lectureForm.description}
                onChange={(e) =>
                  setLectureForm({
                    ...lectureForm,
                    description: e.target.value,
                  })
                }
              />
              <div className="grid grid-cols-2 gap-4">
                <select
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  value={lectureForm.videoSource}
                  onChange={(e) =>
                    setLectureForm({
                      ...lectureForm,
                      videoSource: e.target.value,
                    })
                  }
                >
                  <option value="youtube">YouTube</option>
                  <option value="drive">Google Drive</option>
                  <option value="external">External Link</option>
                </select>
                <input
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  placeholder="Order (e.g., 1)"
                  type="number"
                  value={lectureForm.order}
                  onChange={(e) =>
                    setLectureForm({
                      ...lectureForm,
                      order: Number(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <input
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                placeholder="Video URL"
                value={lectureForm.videoUrl}
                onChange={(e) =>
                  setLectureForm({ ...lectureForm, videoUrl: e.target.value })
                }
                required
              />
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-secondary text-white font-black rounded-2xl shadow-xl shadow-secondary/20 hover:scale-[1.02] transition-all"
                >
                  {editingItem ? "Save Changes" : "Upload Lecture"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLectureModal(false);
                    setEditingItem(null);
                  }}
                  className="px-8 py-4 bg-gray-100 text-gray-400 font-black rounded-2xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Live Modal (Simplified) */}
      {showLiveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-xl p-8 sm:p-12 overflow-hidden relative shadow-2xl">
            <h2 className="text-3xl font-black text-gray-900 mb-8">
              {editingItem ? "Edit Live Session" : "Schedule Live Session"}
            </h2>
            <form onSubmit={handleAddLive} className="space-y-6">
              <input
                className="w-full px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                placeholder="Class Title"
                value={liveForm.title}
                onChange={(e) =>
                  setLiveForm({ ...liveForm, title: e.target.value })
                }
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  type="datetime-local"
                  value={liveForm.startTime}
                  onChange={(e) =>
                    setLiveForm({ ...liveForm, startTime: e.target.value })
                  }
                  required
                />
                <input
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  placeholder="Duration (mins)"
                  type="number"
                  value={liveForm.duration}
                  onChange={(e) =>
                    setLiveForm({
                      ...liveForm,
                      duration: Number(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <select
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  value={liveForm.meetingPlatform}
                  onChange={(e) =>
                    setLiveForm({
                      ...liveForm,
                      meetingPlatform: e.target.value,
                    })
                  }
                >
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="MS Teams">MS Teams</option>
                </select>
                <input
                  className="px-6 py-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-secondary outline-none font-bold"
                  placeholder="Meeting Link"
                  value={liveForm.meetingLink}
                  onChange={(e) =>
                    setLiveForm({ ...liveForm, meetingLink: e.target.value })
                  }
                  required
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-secondary text-white font-black rounded-2xl shadow-xl shadow-secondary/20 hover:scale-[1.02] transition-all"
                >
                  {editingItem ? "Save Changes" : "Schedule Now"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLiveModal(false);
                    setEditingItem(null);
                  }}
                  className="px-8 py-4 bg-gray-100 text-gray-400 font-black rounded-2xl hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherClassManager;
