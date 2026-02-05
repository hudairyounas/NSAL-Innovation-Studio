import React, { useState } from "react";
import { X, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import api from "../api/axios";

const PayFeeModal = ({ isOpen, onClose, feeRecord, onSubmissionSuccess }) => {
  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState("full"); // 'full' or 'custom'
  const [paymentMode, setPaymentMode] = useState("Bank Transfer");
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const balance = feeRecord
    ? feeRecord.totalAmount - feeRecord.paidAmount - feeRecord.discount
    : 0;

  // Sync amount when modal opens or record changes
  React.useEffect(() => {
    if (isOpen && feeRecord) {
      setAmount(balance.toString());
      setPaymentType("full");
    }
  }, [isOpen, feeRecord?._id]);

  if (!isOpen || !feeRecord) return null;

  const handleTypeChange = (type) => {
    setPaymentType(type);
    if (type === "full") {
      setAmount(balance.toString());
    } else {
      setAmount("");
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProofUrl(res.data.url);
    } catch (err) {
      alert("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0)
      return alert("Please enter a valid amount.");
    if (Number(amount) > balance)
      return alert("Amount cannot exceed the remaining balance.");

    setIsSubmitting(true);
    try {
      await api.post("/fees/submit-payment", {
        feeRecordId: feeRecord._id,
        amount: Number(amount),
        paymentMode,
        transactionId,
        notes,
        proofUrl,
      });
      onSubmissionSuccess();
      onClose();
    } catch (err) {
      alert("Submission failed: " + (err.response?.data?.msg || err.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-primary/5 px-8 py-6 flex justify-between items-center border-b border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Pay Fee</h2>
            <p className="text-sm text-gray-500">
              {feeRecord.course?.title} - {feeRecord.feePeriod}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full transition-colors text-gray-400"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Amount Selection */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">
              Amount to Pay
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleTypeChange("full")}
                className={`py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                  paymentType === "full"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-gray-100 bg-gray-50 text-gray-400 hover:border-gray-200"
                }`}
              >
                Full (PKR {balance.toLocaleString()})
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("custom")}
                className={`py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                  paymentType === "custom"
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-gray-100 bg-gray-50 text-gray-400 hover:border-gray-200"
                }`}
              >
                Custom Amount
              </button>
            </div>
            {paymentType === "custom" && (
              <div className="relative animate-in slide-in-from-top-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">
                  PKR
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full pl-14 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-bold"
                  required
                />
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">
                Method
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 font-medium"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="EasyPaisa">EasyPaisa</option>
                <option value="JazzCash">JazzCash</option>
                <option value="Cash">Cash (Physical)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase">
                Trans ID / Reference
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Optional"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Proof Upload */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase">
              Payment Proof (Screenshot)
            </label>
            <div className="relative group">
              <input
                type="file"
                onChange={handleFileUpload}
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={isUploading}
              />
              <div
                className={`p-4 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                  proofUrl
                    ? "border-green-200 bg-green-50"
                    : "border-gray-200 bg-gray-50 group-hover:bg-gray-100"
                }`}
              >
                {isUploading ? (
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                ) : proofUrl ? (
                  <div className="flex items-center gap-2 text-green-600 font-semibold">
                    <CheckCircle className="w-5 h-5" /> Image Uploaded
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-300 mb-2" />
                    <span className="text-sm text-gray-500">
                      Click or drag to upload screenshot
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase">
              Additional Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid for both months..."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none h-20 resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4"
          >
            {isSubmitting ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              "Submit Payment"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PayFeeModal;
