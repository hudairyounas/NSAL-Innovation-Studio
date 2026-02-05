import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  BookOpen,
  FileText,
  Award,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import api from "../api/axios";

const ProgressTracker = ({ studentId, courseId, compact = false }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const url = `/online-lectures/course/${courseId}/progress${studentId ? `?studentId=${studentId}` : ""}`;
        const res = await api.get(url);
        setProgress(res.data);
      } catch (err) {
        console.error("Error fetching progress:", err);
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchProgress();
    }
  }, [studentId, courseId]);

  if (loading)
    return (
      <div className="animate-pulse bg-gray-100 rounded-2xl h-32 w-full"></div>
    );
  if (!progress) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-secondary h-full transition-all duration-1000"
            style={{ width: `${progress.percentage}%` }}
          ></div>
        </div>
        <span className="text-xs font-black text-gray-900">
          {progress.percentage}%
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-50">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-black text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-secondary" /> Learning Progress
        </h3>
        <span className="text-2xl font-black text-secondary">
          {progress.percentage}%
        </span>
      </div>

      <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden mb-8">
        <div
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-secondary transition-all duration-1000 ease-out flex items-center justify-end pr-1 shadow-lg"
          style={{ width: `${progress.percentage}%` }}
        >
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/50">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span className="text-[10px] font-black uppercase text-gray-400">
              Lectures
            </span>
          </div>
          <p className="text-lg font-black text-gray-900">
            {progress.completedLectures}{" "}
            <span className="text-xs font-bold text-gray-400">
              / {progress.totalLectures}
            </span>
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/50">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span className="text-[10px] font-black uppercase text-gray-400">
              Completion
            </span>
          </div>
          <p className="text-lg font-black text-gray-900">
            {progress.percentage}%{" "}
            <span className="text-[10px] font-bold text-gray-400">Done</span>
          </p>
        </div>
      </div>

      <button
        onClick={() => navigate(`/course/${courseId}/player`)}
        className="mt-6 w-full py-3 bg-gray-900 text-white rounded-2xl font-black hover:bg-gray-800 transition-all flex items-center justify-center gap-2 group cursor-pointer"
      >
        Continue Learning
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>

      {progress.percentage === 100 && (
        <div className="mt-6 p-3 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3">
          <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-green-200">
            <Award className="w-5 h-5 text-white" />
          </div>
          <p className="text-xs font-bold text-green-700">
            Course completed! You are eligible for a certificate.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;
