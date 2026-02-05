import React, { useState, useEffect } from "react";
import axios from "../../api/axios";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
} from "chart.js";
import { Pie, Line, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title
);

const AttendanceAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get("/attendance/analytics");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching analytics", err);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await axios.get("/attendance/report/csv", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "attendance_report.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Error downloading report", err);
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading Analytics...</div>;
  if (!stats) return <div className="p-8 text-center">No Data Available</div>;

  // Chart Data Preparation
  const pieData = {
    labels: ["Present", "Absent/Other"],
    datasets: [
      {
        data: [
          stats.overall.present,
          stats.overall.total - stats.overall.present,
        ],
        backgroundColor: ["#10b981", "#ef4444"],
        hoverBackgroundColor: ["#059669", "#dc2626"],
      },
    ],
  };

  const lineData = {
    labels: stats.daily.map((d) => d._id),
    datasets: [
      {
        label: "Present Students",
        data: stats.daily.map((d) => d.present),
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        tension: 0.4,
      },
      {
        label: "Total Records",
        data: stats.daily.map((d) => d.total),
        borderColor: "#9ca3af",
        backgroundColor: "rgba(156, 163, 175, 0.5)",
        borderDash: [5, 5],
        tension: 0.4,
      },
    ],
  };

  const barData = {
    labels: stats.course.map((c) => c.courseName),
    datasets: [
      {
        label: "Attendance %",
        data: stats.course.map((c) => c.percentage),
        backgroundColor: "#8b5cf6",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 mt-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Attendance Analytics
          </h2>
          <button
            onClick={downloadReport}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition shadow-md"
          >
            Export CSV Report
          </button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 font-medium mb-2">
              Overall Attendance
            </h3>
            <p className="text-4xl font-bold text-green-600">
              {stats.overall.percentage}%
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Present vs Total Records
            </p>
          </div>
          {/* More cards could be added here */}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Overall Distribution
            </h3>
            <div className="h-64 flex justify-center">
              <Pie data={pieData} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Weekly Trend (7 Days)
            </h3>
            <div className="h-64">
              <Line data={lineData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 col-span-1 lg:col-span-2">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Course-wise Attendance Performance
            </h3>
            <div className="h-64">
              <Bar data={barData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceAnalytics;
