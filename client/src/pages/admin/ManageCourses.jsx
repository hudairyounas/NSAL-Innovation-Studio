import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import {
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Image as ImageIcon,
  CheckCircle,
  AlertTriangle,
  Layout,
  List,
  Layers,
  Info,
  Settings,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import getImageUrl from "../../utils/imageUrl";

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    duration: "",
    fee: "",
    level: "Beginner",
    batchType: "Weekday",
    prerequisites: [""],
    outcomes: [""],
    structure: [{ title: "", topics: [{ title: "", subtopics: [""] }] }],
    assessmentRules: "",
    certificateEligibility: "",
    status: "Draft",
    visibility: true,
    image: null,
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses/admin");
      setCourses(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching courses:", err);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  // Dynamic Array Handlers
  const addArrayItem = (field) => {
    setFormData({ ...formData, [field]: [...formData[field], ""] });
  };

  const updateArrayItem = (field, index, value) => {
    const newArr = [...formData[field]];
    newArr[index] = value;
    setFormData({ ...formData, [field]: newArr });
  };

  const removeArrayItem = (field, index) => {
    const newArr = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: newArr });
  };

  // Structure Handlers (Nested)
  const addModule = () => {
    setFormData({
      ...formData,
      structure: [
        ...formData.structure,
        { title: "", topics: [{ title: "", subtopics: [""] }] },
      ],
    });
  };

  const updateModule = (mIdx, val) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].title = val;
    setFormData({ ...formData, structure: newStructure });
  };

  const removeModule = (mIdx) => {
    setFormData({
      ...formData,
      structure: formData.structure.filter((_, i) => i !== mIdx),
    });
  };

  const moveModule = (index, direction) => {
    const newStructure = [...formData.structure];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newStructure.length) {
      const [moved] = newStructure.splice(index, 1);
      newStructure.splice(newIndex, 0, moved);
      setFormData({ ...formData, structure: newStructure });
    }
  };

  const addTopic = (mIdx) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics.push({ title: "", subtopics: [""] });
    setFormData({ ...formData, structure: newStructure });
  };

  const updateTopic = (mIdx, tIdx, val) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics[tIdx].title = val;
    setFormData({ ...formData, structure: newStructure });
  };

  const removeTopic = (mIdx, tIdx) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics = newStructure[mIdx].topics.filter(
      (_, i) => i !== tIdx
    );
    setFormData({ ...formData, structure: newStructure });
  };

  const moveTopic = (mIdx, index, direction) => {
    const newStructure = [...formData.structure];
    const newTopics = [...newStructure[mIdx].topics];
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newTopics.length) {
      const [moved] = newTopics.splice(index, 1);
      newTopics.splice(newIndex, 0, moved);
      newStructure[mIdx].topics = newTopics;
      setFormData({ ...formData, structure: newStructure });
    }
  };

  const addSubtopic = (mIdx, tIdx) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics[tIdx].subtopics.push("");
    setFormData({ ...formData, structure: newStructure });
  };

  const updateSubtopic = (mIdx, tIdx, sIdx, val) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics[tIdx].subtopics[sIdx] = val;
    setFormData({ ...formData, structure: newStructure });
  };

  const removeSubtopic = (mIdx, tIdx, sIdx) => {
    const newStructure = [...formData.structure];
    newStructure[mIdx].topics[tIdx].subtopics = newStructure[mIdx].topics[
      tIdx
    ].subtopics.filter((_, i) => i !== sIdx);
    setFormData({ ...formData, structure: newStructure });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (["prerequisites", "outcomes", "structure"].includes(key)) {
          data.append(key, JSON.stringify(formData[key]));
        } else if (key === "image") {
          if (formData[key] instanceof File) {
            data.append(key, formData[key]);
          }
          // If it's not a File (e.g., null or a string URL), we don't append it
          // to avoid sending "null" or overwriting with an old string.
        } else {
          data.append(key, formData[key]);
        }
      });

      if (editingId) {
        await api.put(`/courses/${editingId}`, data);
      } else {
        await api.post("/courses", data);
      }

      setIsModalOpen(false);
      fetchCourses();
      resetForm();
      alert(`Course ${editingId ? "updated" : "added"} successfully!`);
    } catch (err) {
      console.error("Error saving course:", err);
      alert(err.response?.data?.msg || "Failed to save course");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      category: "",
      description: "",
      duration: "",
      fee: "",
      level: "Beginner",
      batchType: "Weekday",
      prerequisites: [""],
      outcomes: [""],
      structure: [{ title: "", topics: [{ title: "", subtopics: [""] }] }],
      assessmentRules: "",
      certificateEligibility: "",
      status: "Draft",
      visibility: true,
      image: null,
    });
    setPreviewImage(null);
    setEditingId(null);
  };

  const handleEdit = (course) => {
    setEditingId(course._id);
    setFormData({
      ...course,
      prerequisites: course.prerequisites || [""],
      outcomes: course.outcomes || [""],
      structure: course.structure || [
        { title: "", topics: [{ title: "", subtopics: [""] }] },
      ],
      image: null, // Don't try to send old image path as file object
    });
    setPreviewImage(getImageUrl(course.image));
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await api.delete(`/courses/${id}`);
        fetchCourses();
      } catch (err) {
        console.error("Error deleting course:", err);
      }
    }
  };

  return (
    <div className="p-4 md:p-8 ml-0 md:ml-64 mt-16 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Manage Courses
            </h1>
            <p className="text-gray-500 mt-1">
              Create and configure courses for NSAL Innovation Studio.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" /> Add New Course
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses?.map((course) => (
              <motion.div
                key={course._id}
                layout
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow"
              >
                <div className="h-40 bg-gray-200 relative">
                  <img
                    src={getImageUrl(course.image)}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <span
                      className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        course.status === "Published"
                          ? "bg-green-500 text-white"
                          : "bg-yellow-500 text-white"
                      }`}
                    >
                      {course.status}
                    </span>
                    {!course.visibility && (
                      <span className="bg-red-500 text-white px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                        Hidden
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                      {course.category}
                    </span>
                    <span className="text-xs font-bold text-gray-400">
                      PKR {course.fee}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">
                    {course.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Info className="w-3 h-3" /> {course.level}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3 h-3" /> {course.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-50">
                    <button
                      onClick={() => handleEdit(course)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal - Course Editor */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-primary text-white">
                <h2 className="text-2xl font-bold">
                  {editingId ? "Edit Course" : "Create New Course"}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <form
                  id="courseForm"
                  onSubmit={handleSubmit}
                  className="space-y-10"
                >
                  {/* Basic Info Section */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 text-primary font-bold border-b pb-2">
                      <Layout className="w-5 h-5" /> Basic Details
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Course Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                          placeholder="e.g. Master Web Development"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Category <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                          placeholder="e.g. Coding"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Duration <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="duration"
                          value={formData.duration}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                          placeholder="e.g. 6 Months"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Fee (PKR) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          name="fee"
                          value={formData.fee}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Level
                        </label>
                        <select
                          name="level"
                          value={formData.level}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none bg-white"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Batch Type
                        </label>
                        <select
                          name="batchType"
                          value={formData.batchType}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none bg-white"
                        >
                          <option value="Weekday">Weekday Only</option>
                          <option value="Weekend">Weekend Only</option>
                          <option value="Both">Both (Hybrid)</option>
                        </select>
                      </div>
                      <div className="md:col-span-3 space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleChange}
                          required
                          rows="4"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none resize-none"
                          placeholder="Provide a detailed overview of the course..."
                        ></textarea>
                      </div>
                    </div>
                  </section>

                  {/* Media & Content Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <section className="space-y-6">
                      <div className="flex items-center gap-2 text-primary font-bold border-b pb-2">
                        <ImageIcon className="w-5 h-5" /> Course Thumbnail
                      </div>
                      <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-3xl p-8 bg-gray-50 group hover:border-primary transition-colors relative overflow-hidden h-64">
                        {previewImage ? (
                          <img
                            src={previewImage}
                            alt="Thumbnail Preview"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center text-gray-400 group-hover:text-primary">
                            <Plus className="w-10 h-10 mx-auto mb-2" />
                            <p className="text-sm font-bold">
                              Click to upload image
                            </p>
                          </div>
                        )}
                        <input
                          type="file"
                          onChange={handleImageChange}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        {previewImage && (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="text-white font-bold bg-primary/80 px-4 py-2 rounded-xl">
                              Change Image
                            </span>
                          </div>
                        )}
                      </div>
                    </section>

                    <section className="space-y-6">
                      <div className="flex items-center gap-2 text-primary font-bold border-b pb-2">
                        <CheckCircle className="w-5 h-5" /> Learning Outcomes &
                        Prerequisites
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                            Learning Outcomes
                          </label>
                          {formData.outcomes?.map((item, i) => (
                            <div key={i} className="flex gap-2 mb-2">
                              <input
                                value={item}
                                onChange={(e) =>
                                  updateArrayItem("outcomes", i, e.target.value)
                                }
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none text-sm"
                                placeholder={`Outcome ${i + 1}`}
                              />
                              <button
                                type="button"
                                onClick={() => removeArrayItem("outcomes", i)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addArrayItem("outcomes")}
                            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 mt-2"
                          >
                            + Add Outcome
                          </button>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">
                            Prerequisites
                          </label>
                          {formData.prerequisites?.map((item, i) => (
                            <div key={i} className="flex gap-2 mb-2">
                              <input
                                value={item}
                                onChange={(e) =>
                                  updateArrayItem(
                                    "prerequisites",
                                    i,
                                    e.target.value
                                  )
                                }
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-primary outline-none text-sm"
                                placeholder={`Prerequisite ${i + 1}`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  removeArrayItem("prerequisites", i)
                                }
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addArrayItem("prerequisites")}
                            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 mt-2"
                          >
                            + Add Prerequisite
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Course Structure - The Builder */}
                  <section className="space-y-6 bg-gray-50 rounded-4xl p-6 lg:p-10 border border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
                      <div className="flex items-center gap-2 text-primary font-bold">
                        <List className="w-6 h-6" /> Course Builder
                      </div>
                      <button
                        type="button"
                        onClick={addModule}
                        className="flex items-center gap-2 px-4 py-2 bg-white text-primary border border-primary/20 rounded-xl text-sm font-bold hover:bg-primary hover:text-white transition-all"
                      >
                        <Plus className="w-4 h-4" /> Add Module
                      </button>
                    </div>

                    <div className="space-y-8 mt-6">
                      {formData.structure?.map((module, mIdx) => (
                        <div
                          key={mIdx}
                          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 lg:p-6 relative group"
                        >
                          <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {mIdx > 0 && (
                              <button
                                type="button"
                                onClick={() => moveModule(mIdx, "up")}
                                className="w-8 h-8 bg-white text-gray-400 hover:text-primary rounded-full flex items-center justify-center shadow-sm border border-gray-100"
                              >
                                <ChevronUp className="w-4 h-4" />
                              </button>
                            )}
                            {mIdx < formData.structure.length - 1 && (
                              <button
                                type="button"
                                onClick={() => moveModule(mIdx, "down")}
                                className="w-8 h-8 bg-white text-gray-400 hover:text-primary rounded-full flex items-center justify-center shadow-sm border border-gray-100"
                              >
                                <ChevronDown className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeModule(mIdx)}
                              className="w-8 h-8 bg-red-100 text-red-500 rounded-full flex items-center justify-center shadow-sm"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3 mb-6">
                            <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
                              {mIdx + 1}
                            </span>
                            <input
                              value={module.title}
                              onChange={(e) =>
                                updateModule(mIdx, e.target.value)
                              }
                              required
                              className="flex-1 text-lg font-bold text-gray-900 border-none focus:ring-0 p-0 placeholder-gray-300"
                              placeholder="Module Title (e.g. Introduction to React)"
                            />
                          </div>

                          <div className="ml-6 sm:ml-11 space-y-4">
                            {module.topics?.map((topic, tIdx) => (
                              <div
                                key={tIdx}
                                className="bg-gray-50/50 rounded-xl p-4 border border-gray-100 relative group/topic"
                              >
                                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/topic:opacity-100 transition-opacity">
                                  {tIdx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        moveTopic(mIdx, tIdx, "up")
                                      }
                                      className="text-gray-400 hover:text-primary"
                                    >
                                      <ChevronUp className="w-4 h-4" />
                                    </button>
                                  )}
                                  {tIdx < module.topics.length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        moveTopic(mIdx, tIdx, "down")
                                      }
                                      className="text-gray-400 hover:text-primary"
                                    >
                                      <ChevronDown className="w-4 h-4" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeTopic(mIdx, tIdx)}
                                    className="text-gray-300 hover:text-red-500 transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>

                                <div className="flex items-center gap-2 mb-3">
                                  <div className="w-2 h-2 rounded-full bg-primary/40"></div>
                                  <input
                                    value={topic.title}
                                    onChange={(e) =>
                                      updateTopic(mIdx, tIdx, e.target.value)
                                    }
                                    required
                                    className="flex-1 text-sm font-bold text-gray-700 bg-transparent border-none focus:ring-0 p-0"
                                    placeholder="Topic name"
                                  />
                                </div>

                                <div className="ml-4 space-y-2">
                                  {topic.subtopics?.map((sub, sIdx) => (
                                    <div
                                      key={sIdx}
                                      className="flex items-center gap-2 pr-8"
                                    >
                                      <div className="w-1.5 h-1.5 border border-gray-400 rounded-full"></div>
                                      <input
                                        value={sub}
                                        onChange={(e) =>
                                          updateSubtopic(
                                            mIdx,
                                            tIdx,
                                            sIdx,
                                            e.target.value
                                          )
                                        }
                                        className="flex-1 text-xs text-gray-600 bg-transparent border-none focus:ring-0 p-0"
                                        placeholder="Subtopic details"
                                      />
                                      {topic.subtopics.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            removeSubtopic(mIdx, tIdx, sIdx)
                                          }
                                          className="text-gray-300 hover:text-red-400 transition-colors"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() => addSubtopic(mIdx, tIdx)}
                                    className="text-[10px] font-bold text-primary/60 hover:text-primary"
                                  >
                                    + Add Subtopic
                                  </button>
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => addTopic(mIdx)}
                              className="w-full py-2 border border-dashed border-gray-200 rounded-lg text-xs font-bold text-gray-400 hover:text-primary hover:border-primary transition-all"
                            >
                              + Add Topic
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Rules & Eligibility Section */}
                  <section className="space-y-6">
                    <div className="flex items-center gap-2 text-primary font-bold border-b pb-2">
                      <Settings className="w-5 h-5" /> Admin Controls
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Assessment Rules
                        </label>
                        <textarea
                          name="assessmentRules"
                          value={formData.assessmentRules}
                          onChange={handleChange}
                          rows="3"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none text-sm resize-none"
                          placeholder="e.g. 70% MCQ pass marks required"
                        ></textarea>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">
                          Certificate Eligibility
                        </label>
                        <textarea
                          name="certificateEligibility"
                          value={formData.certificateEligibility}
                          onChange={handleChange}
                          rows="3"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none text-sm resize-none"
                          placeholder="e.g. 80% attendance must be maintained"
                        ></textarea>
                      </div>
                      <div className="space-y-4 pt-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <p className="font-bold text-gray-900">
                              Course Visibility
                            </p>
                            <p className="text-xs text-gray-500">
                              Toggle whether course is visible on portal
                            </p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              name="visibility"
                              checked={formData.visibility}
                              onChange={handleChange}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                          </label>
                        </div>
                      </div>
                      <div className="space-y-2 pt-4">
                        <label className="text-sm font-bold text-gray-700">
                          Publishing Status
                        </label>
                        <div className="flex gap-4">
                          <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all peer-checked:bg-primary ${formData.status === 'Draft' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-white border-gray-100'}">
                            <input
                              type="radio"
                              name="status"
                              value="Draft"
                              checked={formData.status === "Draft"}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <Edit className="w-4 h-4" /> Draft
                          </label>
                          <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${formData.status === 'Published' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-white border-gray-100'}">
                            <input
                              type="radio"
                              name="status"
                              value="Published"
                              checked={formData.status === "Published"}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <CheckCircle className="w-4 h-4" /> Published
                          </label>
                        </div>
                      </div>
                    </div>
                  </section>
                </form>
              </div>

              <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3 bg-white">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  form="courseForm"
                  type="submit"
                  className="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg hover:shadow-primary/30 transition-all flex items-center gap-2"
                >
                  <Save className="w-5 h-5" />{" "}
                  {editingId ? "Update Course" : "Save Course"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageCourses;
