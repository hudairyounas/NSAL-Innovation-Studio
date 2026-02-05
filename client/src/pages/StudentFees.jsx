import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import {
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { getFileUrl } from "../utils/fileUrl";

import PayFeeModal from "../components/PayFeeModal";

const StudentFees = () => {
  const [feeData, setFeeData] = useState({ feeRecords: [], payments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [localReceipts, setLocalReceipts] = useState({});
  const [generating, setGenerating] = useState({});
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchMyFees();
    }
  }, [user]);

  const fetchMyFees = async () => {
    try {
      // Student ID could be in studentId or id/referenceId depending on structure
      const studentId =
        user.role === "student"
          ? user.studentId || user._id || user.id || user.referenceId
          : null;

      if (studentId) {
        const res = await api.get(`/fees/history/${studentId}`);
        setFeeData(res.data);
      }
    } catch (err) {
      console.error("Error fetching fees:", err);
      setError("Failed to load fee details.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = (record) => {
    setSelectedRecord(record);
    setIsPayModalOpen(true);
  };

  const handleSubmissionSuccess = () => {
    fetchMyFees();
    alert("Payment submitted successfully! Admin will review it shortly.");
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

  if (loading)
    return <div className="p-8 text-center">Loading fee details...</div>;

  if (feeData.feeRecords.length === 0) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center mt-20">
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-12">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-600">No Fees Found</h2>
          <p className="text-gray-400 mt-2">
            Your fee records haven't been generated yet. Please contact the
            administration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 mt-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-display">
            Financial Dashboard
          </h1>
          <p className="text-gray-500">
            Track your courses, payments, and download fee slips.
          </p>
        </div>
      </div>

      {/* Course Summary Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {feeData.feeRecords.map((record) => (
          <div
            key={record._id}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <span
                className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                  record.status === "Paid"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {record.status}
              </span>
              <span className="text-xs font-bold text-gray-400">
                {record.feePeriod}
              </span>
            </div>
            <h3 className="font-bold text-gray-800 mb-1">
              {record.course?.title}
            </h3>
            <div className="flex items-end justify-between mt-4">
              <div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Balance Due
                </p>
                <p className="text-xl font-bold text-gray-900">
                  PKR{" "}
                  {(
                    record.totalAmount -
                    record.paidAmount -
                    record.discount
                  ).toLocaleString()}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {record.totalAmount - record.paidAmount - record.discount >
                  0 && (
                  <button
                    onClick={() => handlePayNow(record)}
                    className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/90 transition-all shadow-sm"
                  >
                    Pay Now
                  </button>
                )}
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 font-bold uppercase italic">
                    Paid: {record.paidAmount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Payment Timeline */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" /> Payment Timeline
        </h2>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5">Course / Period</th>
                  <th className="px-8 py-5">Amount</th>
                  <th className="px-8 py-5">Method / Status</th>
                  <th className="px-8 py-5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {/* Unified List of Payments (both approved and pending) */}
                {(() => {
                  const allPayments = [
                    ...feeData.feeRecords.flatMap((record) =>
                      record.transactions.map((tx) => ({
                        ...tx,
                        courseTitle: record.course?.title,
                        feePeriod: record.feePeriod,
                        sourceRecordId: record._id,
                        isApproved: true,
                      })),
                    ),
                    ...feeData.payments
                      .filter((p) => p.status !== "approved")
                      .map((p) => ({
                        date: p.paymentDate || p.createdAt,
                        amount: p.amount,
                        type: p.paymentMode,
                        status: p.status,
                        courseTitle: p.feeRecordId?.course?.title,
                        feePeriod: p.feeRecordId?.feePeriod,
                        isApproved: false,
                      })),
                  ].sort((a, b) => new Date(b.date) - new Date(a.date));

                  if (allPayments.length === 0) {
                    return (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-12 text-gray-400 italic"
                        >
                          No payments recorded yet.
                        </td>
                      </tr>
                    );
                  }

                  return allPayments.map((p, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-gray-50/50 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              p.isApproved
                                ? "bg-green-50 text-green-600"
                                : p.status === "pending"
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-red-50 text-red-600"
                            }`}
                          >
                            {p.isApproved ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : p.status === "pending" ? (
                              <Clock className="w-4 h-4" />
                            ) : (
                              <X className="w-4 h-4" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-gray-700">
                            {new Date(p.date).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="text-sm font-bold text-gray-800">
                          {p.courseTitle}
                        </div>
                        <div className="text-[10px] text-secondary font-bold uppercase">
                          {p.feePeriod}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-gray-900 font-mono">
                          PKR {p.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium w-fit">
                            {p.type || "Online"}
                          </span>
                          {!p.isApproved && (
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                p.status === "pending"
                                  ? "text-amber-500"
                                  : "text-red-500"
                              }`}
                            >
                              {p.status}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        {p.isApproved && p.receiptUrl ? (
                          <a
                            href={getFileUrl(p.receiptUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary hover:text-white transition-all"
                          >
                            <Download className="w-3.5 h-3.5" /> Receipt
                          </a>
                        ) : p.isApproved && !p.receiptUrl ? (
                          <button
                            onClick={() =>
                              handleGenerate(p.sourceRecordId, p.txIndex)
                            }
                            className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-600 text-[10px] font-bold uppercase"
                          >
                            Generate Slip
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            Processing...
                          </span>
                        )}
                      </td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <PayFeeModal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        feeRecord={selectedRecord}
        onSubmissionSuccess={handleSubmissionSuccess}
      />
    </div>
  );
};

export default StudentFees;
