import React, { useState, useEffect } from "react";
import {
  Check,
  X,
  Eye,
  FileText,
  Clock,
  AlertCircle,
  Loader2,
} from "lucide-react";
import api from "../../api/axios";
import { getFileUrl } from "../../utils/fileUrl";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [selectedProof, setSelectedProof] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(null);

  useEffect(() => {
    fetchPendingPayments();
  }, []);

  const fetchPendingPayments = async () => {
    try {
      const res = await api.get("/fees/pending-payments");
      setPayments(res.data);
    } catch (err) {
      console.error("Error fetching payments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to approve this payment? This will update the student balance.",
      )
    )
      return;

    setProcessingId(id);
    try {
      await api.put(`/fees/approve-payment/${id}`);
      setPayments(payments.filter((p) => p._id !== id));
      alert("Payment approved successfully!");
    } catch (err) {
      alert("Approval failed: " + (err.response?.data?.msg || err.message));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason)
      return alert("Please provide a reason for rejection.");

    const id = showRejectModal;
    setProcessingId(id);
    try {
      await api.put(`/fees/reject-payment/${id}`, { reason: rejectionReason });
      setPayments(payments.filter((p) => p._id !== id));
      setShowRejectModal(null);
      setRejectionReason("");
      alert("Payment rejected.");
    } catch (err) {
      alert("Rejection failed: " + (err.response?.data?.msg || err.message));
    } finally {
      setProcessingId(null);
    }
  };

  if (loading)
    return (
      <div className="p-8 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
      </div>
    );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pending Payments</h1>
          <p className="text-gray-500 text-sm">
            Review and approve fee submissions from students and parents.
          </p>
        </div>
        <div className="bg-amber-50 px-4 py-2 rounded-xl border border-amber-100 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" />
          <span className="text-amber-700 font-bold">
            {payments.length} Pending
          </span>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-100">
          <Check className="w-12 h-12 text-green-200 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-400">
            All clear! No pending payments.
          </h3>
        </div>
      ) : (
        <div className="grid gap-6">
          {payments.map((payment) => (
            <div
              key={payment._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-50">
                {/* Info Section */}
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {payment.studentId?.name}
                      </h3>
                      <p className="text-primary font-semibold text-sm">
                        {payment.feeRecordId?.course?.title} -{" "}
                        {payment.feeRecordId?.feePeriod}
                      </p>
                    </div>
                    <span className="bg-gray-50 text-gray-500 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">
                      {payment.paymentMode}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        Amount
                      </p>
                      <p className="text-lg font-bold text-gray-900">
                        PKR {payment.amount.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        Trans ID
                      </p>
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {payment.transactionId || "N/A"}
                      </p>
                    </div>
                  </div>

                  {payment.notes && (
                    <div className="bg-blue-50/50 p-3 rounded-xl text-sm text-blue-700 italic border border-blue-50">
                      "{payment.notes}"
                    </div>
                  )}

                  <div className="text-[10px] text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Submitted{" "}
                    {new Date(payment.createdAt).toLocaleString()}
                  </div>
                </div>

                {/* Proof Section */}
                <div className="p-6 md:w-64 bg-gray-50 flex flex-col items-center justify-center gap-4">
                  {payment.proofUrl ? (
                    <div
                      className="relative group cursor-pointer"
                      onClick={() => setSelectedProof(payment.proofUrl)}
                    >
                      <img
                        src={getFileUrl(payment.proofUrl)}
                        alt="Proof"
                        className="w-32 h-32 object-cover rounded-xl shadow-sm border border-white"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                        <Eye className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 border-2 border-dashed border-gray-200">
                      <FileText className="w-10 h-10" />
                    </div>
                  )}
                  <p className="text-[10px] text-gray-400 font-bold uppercase">
                    Payment Proof
                  </p>
                </div>

                {/* Actions Section */}
                <div className="p-6 md:w-48 flex md:flex-col items-center justify-center gap-3">
                  <button
                    onClick={() => handleApprove(payment._id)}
                    disabled={processingId === payment._id}
                    className="flex-1 md:w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    {processingId === payment._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    Approve
                  </button>
                  <button
                    onClick={() => setShowRejectModal(payment._id)}
                    disabled={processingId === payment._id}
                    className="flex-1 md:w-full py-3 bg-white text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Proof Preview Modal */}
      {selectedProof && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedProof(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={getFileUrl(selectedProof)}
              alt="Full Proof"
              className="rounded-2xl shadow-2xl"
            />
            <button className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Reject Payment
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Please provide a reason. This will be shown to the student.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Invalid transaction ID, wrong amount..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none h-32 resize-none mb-6"
            />

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setShowRejectModal(null);
                  setRejectionReason("");
                }}
                className="py-3 bg-gray-100 text-gray-600 rounded-xl font-bold hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200"
              >
                Reject Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
