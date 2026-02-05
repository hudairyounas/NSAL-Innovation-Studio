import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import getImageUrl from "../utils/imageUrl";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Calendar,
  Users,
  Award,
  BookOpen,
  CheckCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  MapPin,
  DollarSign,
  ArrowRight,
  HelpCircle,
} from "lucide-react";

const CourseDetail = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedModule, setExpandedModule] = useState(0); // First module open by default

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/courses/${id}`);
        setCourse(res.data);
      } catch (err) {
        console.error("Error fetching course details:", err);
        setError("Failed to load course details.");
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
      </div>
    );

  if (error || !course)
    return (
      <div className="min-h-screen pt-32 text-center px-4">
        <h2 className="text-2xl font-bold text-gray-800">
          {error || "Course not found"}
        </h2>
        <Link
          to="/courses"
          className="text-primary hover:underline mt-4 inline-block"
        >
          &larr; Back to Courses
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <div className="bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            <div className="flex-1 space-y-4">
              <span className="inline-block px-3 py-1 bg-secondary text-white text-xs font-bold rounded-full uppercase tracking-wider">
                {course.category}
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
                {course.title}
              </h1>
              <p className="text-lg md:text-xl text-gray-200 max-w-2xl">
                {course.description.substring(0, 150)}...
              </p>

              <div className="flex flex-wrap gap-6 text-sm font-medium pt-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-secondary" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-secondary" />
                  <span>{course.level} Level</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-secondary" />
                  <span>{course.batchType} Classes</span>
                </div>
              </div>

              <div className="pt-6">
                <Link
                  to="/admission"
                  className="inline-flex items-center gap-2 bg-secondary text-white px-8 py-3 rounded-xl font-bold hover:bg-white hover:text-secondary transition-all transform hover:-translate-y-1 shadow-lg"
                >
                  Apply for Admission <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            <div className="w-full md:w-1/3 hidden md:block">
              {/* Hero Image/Banner could go here, for now keeping it clean with just text on the left and potential image on right if provided */}
              <motion.img
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                src={getImageUrl(course.image)}
                alt={course.title}
                className="w-full h-64 object-cover rounded-2xl shadow-2xl border-4 border-white/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Overview */}
            <section
              id="overview"
              className="bg-white p-8 rounded-3xl shadow-md border border-gray-100"
            >
              <div className="flex items-center gap-3 mb-6">
                <BookOpen className="w-6 h-6 text-secondary" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Course Overview
                </h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-6">
                {course.description}
              </p>

              {course.outcomes && course.outcomes.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    What you'll learn
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {course.outcomes.map((outcome, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                        <span className="text-gray-700 text-sm">{outcome}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Curriculum */}
            <section
              id="curriculum"
              className="bg-white p-8 rounded-3xl shadow-md border border-gray-100"
            >
              <div className="flex items-center gap-3 mb-6">
                <FileText className="w-6 h-6 text-secondary" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Course Curriculum
                </h2>
              </div>

              <div className="space-y-4">
                {course.structure &&
                  course.structure.map((module, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedModule(expandedModule === idx ? null : idx)
                        }
                        className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <span className="font-bold text-gray-800 flex items-center gap-3">
                          <span className="bg-white w-8 h-8 rounded-full flex items-center justify-center text-sm border border-gray-200 text-gray-500">
                            {idx + 1}
                          </span>
                          {module.title}
                        </span>
                        {expandedModule === idx ? (
                          <ChevronUp className="w-5 h-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-500" />
                        )}
                      </button>
                      <AnimatePresence>
                        {expandedModule === idx && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-gray-200 bg-white"
                          >
                            <ul className="p-4 space-y-2">
                              {module.topics.map((topic, tIdx) => (
                                <li
                                  key={tIdx}
                                  className="flex flex-col ml-4 border-l-2 border-gray-100 pl-4 py-1"
                                >
                                  <span className="font-medium text-gray-800 text-sm">
                                    {topic.title}
                                  </span>
                                  {topic.subtopics &&
                                    topic.subtopics.length > 0 && (
                                      <span className="text-xs text-gray-500 mt-1">
                                        {topic.subtopics.join(", ")}
                                      </span>
                                    )}
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
              </div>
            </section>

            {/* Prerequisites & Eligibility */}
            <section className="bg-white p-8 rounded-3xl shadow-md border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="w-6 h-6 text-secondary" />
                <h2 className="text-2xl font-bold text-gray-900">
                  Requirements
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">
                    Prerequisites
                  </h4>
                  <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                    {course.prerequisites && course.prerequisites.length > 0 ? (
                      course.prerequisites.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))
                    ) : (
                      <li>
                        No specific prerequisites. Passion for learning is
                        enough!
                      </li>
                    )}
                  </ul>
                </div>
                {course.certificateEligibility && (
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2">
                      Certificate Eligibility
                    </h4>
                    <p className="text-gray-600 text-sm">
                      {course.certificateEligibility}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Enrollment Card */}
            <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 sticky top-24">
              <div className="mb-6 pb-6 border-b border-gray-100">
                <span className="text-gray-500 text-sm uppercase font-bold tracking-wider">
                  Total Course Fee
                </span>
                <div className="flex items-end gap-2 mt-1">
                  <span className="text-4xl font-extrabold text-primary">
                    PKR {course.fee}
                  </span>
                  {/* <span className="text-gray-400 line-through text-lg">PKR {Math.round(course.fee * 1.2)}</span> */}
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    {" "}
                    <MapPin className="w-4 h-4" /> Mode
                  </span>
                  <span className="font-bold text-gray-800">On-Campus</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    {" "}
                    <Clock className="w-4 h-4" /> Duration
                  </span>
                  <span className="font-bold text-gray-800">
                    {course.duration}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    {" "}
                    <Calendar className="w-4 h-4" /> Start Date
                  </span>
                  <span className="font-bold text-gray-800">
                    Open Admission
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center gap-2">
                    {" "}
                    <Award className="w-4 h-4" /> Certification
                  </span>
                  <span className="font-bold text-gray-800">Yes</span>
                </div>
              </div>

              <Link
                to="/admission"
                className="w-full block text-center bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl mb-3"
              >
                Enroll Now
              </Link>
              <p className="text-center text-xs text-gray-400">
                Limited seats available for the upcoming batch.
              </p>
            </div>

            {/* Need Help? */}
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-blue-600">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900">Need Help?</h3>
              </div>
              <p className="text-sm text-blue-800 mb-4 leading-relaxed">
                Not sure if this course is right for you? Talk to our admission
                counselors.
              </p>
              <Link
                to="/contact"
                className="text-sm font-bold text-blue-600 hover:text-blue-700 underline"
              >
                Contact Us &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
