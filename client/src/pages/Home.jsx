import React, { useState, useEffect } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Home = () => {
  const [courses, setCourses] = useState([]);

  console.log("Home - Courses state:", courses);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get("/courses");
        setCourses(res.data);
      } catch (err) {
        console.error("Error fetching courses:", err);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative bg-primary text-white py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Master the <span className="text-secondary">Future</span> of Tech
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl">
              Join NSAL Innovation Studio to learn industry-leading skills in
              Web Development, Graphic Design, and Digital Marketing.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/admission"
                className="btn-primary flex items-center gap-2"
              >
                Enroll Now <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/courses"
                className="btn-outline border-white text-white hover:bg-white hover:text-primary"
              >
                Explore Courses
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Our Top Programs
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover the skills that are in high demand across the globe.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.isArray(courses) && courses.length > 0 ? (
              courses.map((course, index) => (
                <motion.div
                  key={course._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100"
                >
                  <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-6">
                    <BookOpen className="w-8 h-8 text-secondary" />
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-3">
                    {course.title}
                  </h3>
                  <p className="text-gray-600 line-clamp-3">
                    {course.description}
                  </p>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-10">
                <p className="text-gray-500 text-lg">
                  No courses available at the moment. Check back soon!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
