import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { motion } from "framer-motion";
import { Clock, DollarSign, BookOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import getImageUrl from "../utils/imageUrl";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  console.log("Courses state:", courses);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get("/courses");
        console.log(
          "Courses API response:",
          res.data,
          "Type:",
          typeof res.data,
          "Is Array:",
          Array.isArray(res.data)
        );
        setCourses(res.data);
      } catch (err) {
        console.error("Error fetching courses:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="pt-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary mb-4">
            Our Professional Courses
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Industry-relevant courses designed to help you launch your career in
            technology and design.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.isArray(courses) && courses.length > 0 ? (
            courses.map((course, index) => (
              <motion.div
                key={course._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all group"
              >
                <div className="h-48 overflow-hidden bg-gray-100 flex items-center justify-center">
                  {course.image ? (
                    <img
                      src={getImageUrl(course.image)}
                      alt={course.title}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <BookOpen className="w-16 h-16 text-gray-300" />
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-primary mb-2">
                    {course.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-secondary" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-secondary" />
                      <span>PKR {course.fee}</span>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Course Highlights
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {course.structure && course.structure.length > 0 ? (
                        course.structure[0].topics
                          .slice(0, 3)
                          .map((topic, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-md font-medium"
                            >
                              {topic.title}
                            </span>
                          ))
                      ) : (
                        <span className="text-xs text-gray-400 italic">
                          Multiple Modules & Topics
                        </span>
                      )}
                      {course.structure &&
                        course.structure.length > 0 &&
                        course.structure[0].topics.length > 3 && (
                          <span className="px-2 py-1 bg-gray-50 text-gray-500 text-xs rounded-md font-medium">
                            +{course.structure[0].topics.length - 3} more
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link
                      to={`/courses/${course._id}`}
                      className="flex-1 btn-outline flex items-center justify-center gap-2 border-primary text-primary hover:bg-primary hover:text-white"
                    >
                      View Details
                    </Link>
                    <Link
                      to="/admission"
                      className="flex-1 btn-primary flex items-center justify-center gap-2"
                    >
                      Apply
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <h3 className="text-xl font-medium text-gray-600">
                No active courses right now
              </h3>
              <p className="text-gray-500">
                Check back later for new programs.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Courses;
