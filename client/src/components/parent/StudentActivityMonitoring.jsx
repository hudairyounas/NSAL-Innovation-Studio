import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import {
  Calendar,
  DollarSign,
  Award,
  ChevronLeft,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  FileText,
  RefreshCw,
} from "lucide-react";
import { getFileUrl } from "../../utils/fileUrl";
import ProgressTracker from "../ProgressTracker";

const StudentActivityMonitoring = ({ studentId, studentName, onBack }) => {
  const [activeTab, setActiveTab] = useState("attendance");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    attendance: [],
    fees: { feeRecords: [], payments: [] },
    certificates: [],
    activity: null,
  });
  const [localReceipts, setLocalReceipts] = useState({});
  const [generating, setGenerating] = useState({});

  useEffect(() => {
    fetchMonitoringData();
  }, [studentId]);

  const fetchMonitoringData = async () => {
    setLoading(true);
    try {
      const [activityRes, attendanceRes, feesRes, certRes] = await Promise.all([
        api.get(`/parents/student-activity/${studentId}`),
        api.get(`/parents/student-attendance/${studentId}`),
        api.get(`/parents/student-fees/${studentId}`),
        api.get(`/parents/student-certificates/${studentId}`),
      ]);

      setData({
        activity: activityRes.data,
        attendance: attendanceRes.data,
        fees: feesRes.data,
        certificates: certRes.data,
      });
    } catch (err) {
      console.error("Error fetching monitoring data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (recordId, idx) => {
    const key = `${recordId}-${idx}`;
    setGenerating({ ...generating, [key]: true });
    try {
      const res = await api.get(`/fees/slip/${recordId}/${idx}`);
      setLocalReceipts({ ...localReceipts, [key]: res.data.receiptUrl });
    } catch (err) {
      alert(
        "Failed to generate slip: " + (err.response?.data?.msg || err.message),
      );
    } finally {
      setGenerating({ ...generating, [key]: false });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-600 font-medium">Loading student activity...</p>
      </div>
    );
  }

  const tabs = [
    { id: "attendance", label: "Attendance", icon: Calendar },
    { id: "fees", label: "Fees & Payments", icon: DollarSign },
    { id: "progress", label: "Learning Progress", icon: BookOpen },
    { id: "certificates", label: "Certificates", icon: Award },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/50">
        <button
          onClick={onBack}
          className="flex items-center text-sm text-gray-500 hover:text-blue-600 transition mb-4 group"
        >
          <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </button>
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{studentName}</h2>
            <p className="text-gray-500 text-sm">
              Activity Monitoring Dashboard
            </p>
          </div>
          <div className="text-right">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                data.activity?.student?.status === "Approved"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {data.activity?.student?.status || "Active"}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-100 px-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-4 px-6 border-b-2 transition font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="p-6">
        {activeTab === "attendance" && (
          <div className="space-y-4">
            {data.attendance.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No attendance records found for this student.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.attendance.map((record) => (
                  <div
                    key={record._id}
                    className="p-4 rounded-xl border border-gray-100 hover:border-blue-100 transition bg-white shadow-sm flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        {record.courseId?.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(record.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tight ${
                          record.status === "Present"
                            ? "bg-green-100 text-green-700"
                            : record.status === "Absent"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "fees" && (
          <div className="space-y-8">
            {data.fees.feeRecords.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No fee records found for this student.</p>
              </div>
            ) : (
              <>
                {/* Active Fee Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.fees.feeRecords.map((fee) => (
                    <div
                      key={fee._id}
                      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            fee.status === "Paid"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {fee.status}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">
                          {fee.feePeriod}
                        </span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-1 leading-tight">
                        {fee.course?.title}
                      </h3>
                      <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-end">
                        <div>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">
                            Paid so far
                          </p>
                          <p className="text-lg font-bold text-gray-900">
                            PKR {fee.paidAmount.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-gray-400 font-bold uppercase">
                            Total
                          </p>
                          <p className="text-sm font-bold text-gray-600">
                            PKR {fee.totalAmount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Detailed Payment Timeline */}
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" /> Verified
                      Payment Timeline
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50/50 text-[10px] font-bold uppercase text-gray-400 tracking-widest">
                        <tr>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Ref / Period</th>
                          <th className="px-6 py-4">Amount</th>
                          <th className="px-6 py-4">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {data.fees.feeRecords.every(
                          (r) => r.transactions.length === 0,
                        ) ? (
                          <tr>
                            <td
                              colSpan="4"
                              className="text-center py-10 text-gray-400 italic"
                            >
                              No payments recorded.
                            </td>
                          </tr>
                        ) : (
                          <>
                            {data.fees.feeRecords.flatMap((record, rIdx) =>
                              record.transactions.map((tx, tIdx) => {
                                const key = `${record._id}-${tIdx}`;
                                const currentReceiptUrl =
                                  localReceipts[key] || tx.receiptUrl;
                                const isGenerating = generating[key];

                                return (
                                  <tr
                                    key={key}
                                    className="hover:bg-gray-50/30 transition-colors border-l-2 border-l-primary/10"
                                  >
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                      {new Date(tx.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                      <div className="text-xs font-bold text-gray-400 uppercase italic leading-none">
                                        {record.feePeriod}
                                      </div>
                                      <div className="text-[10px] text-gray-300 font-medium">
                                        {tx.type || "Installment"}
                                      </div>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-700">
                                      PKR {tx.amount.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                      {currentReceiptUrl ? (
                                        <a
                                          href={getFileUrl(currentReceiptUrl)}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-primary hover:text-primary/70 flex items-center gap-1 text-xs font-bold"
                                        >
                                          <Download className="w-3 h-3" />
                                          Slip
                                        </a>
                                      ) : (
                                        <button
                                          onClick={() =>
                                            handleGenerate(record._id, tIdx)
                                          }
                                          disabled={isGenerating}
                                          className="text-blue-500 hover:text-blue-600 disabled:opacity-50 flex items-center gap-1 text-[10px] font-bold uppercase"
                                        >
                                          <RefreshCw
                                            className={`w-3 h-3 ${
                                              isGenerating ? "animate-spin" : ""
                                            }`}
                                          />
                                          {isGenerating
                                            ? "Wait..."
                                            : "Get Slip"}
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              }),
                            )}
                          </>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "progress" && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Course Progress
            </h3>
            {data.fees.feeRecords.map((fee) => (
              <ProgressTracker
                key={fee._id}
                studentId={studentId}
                courseId={fee.course?._id}
              />
            ))}
          </div>
        )}

        {activeTab === "certificates" && (
          <div className="space-y-4">
            {data.certificates.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <Award className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No certificates have been issued to this student yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.certificates.map((cert) => (
                  <div
                    key={cert._id}
                    className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm flex items-center group hover:border-blue-200 transition"
                  >
                    <div className="w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center mr-6 group-hover:scale-110 transition-transform">
                      <Award className="w-8 h-8 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">
                        {cert.courseTitle}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        Issued: {new Date(cert.issueDate).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2">
                        {cert.pdfUrl && (
                          <a
                            href={getFileUrl(cert.pdfUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-700 font-bold"
                          >
                            <FileText className="w-3 h-3" />
                            View PDF
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="ml-4">
                      <span
                        className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          cert.status === "Issued"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cert.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentActivityMonitoring;
