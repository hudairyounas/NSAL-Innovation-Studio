import React, { useState } from "react";
import {
  X,
  Clock,
  Download,
  CreditCard,
  Calendar,
  RefreshCw,
} from "lucide-react";
import api from "../../api/axios";
import { getFileUrl } from "../../utils/fileUrl";

const FeeHistoryModal = ({ record, onClose }) => {
  const [localReceipts, setLocalReceipts] = useState({});
  const [generating, setGenerating] = useState({});

  if (!record) return null;

  const handleGenerate = async (idx) => {
    setGenerating({ ...generating, [idx]: true });
    try {
      const res = await api.get(`/fees/slip/${record._id}/${idx}`);
      setLocalReceipts({ ...localReceipts, [idx]: res.data.receiptUrl });
    } catch (err) {
      alert(
        "Failed to generate slip: " + (err.response?.data?.msg || err.message)
      );
    } finally {
      setGenerating({ ...generating, [idx]: false });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-secondary p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 p-2 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Transaction History</h2>
              <p className="text-white/80 text-sm">
                {record.student?.name} — {record.course?.title}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <div className="space-y-4">
            {record.transactions && record.transactions.length > 0 ? (
              record.transactions.map((tx, idx) => {
                const currentReceiptUrl = localReceipts[idx] || tx.receiptUrl;
                const isGenerating = generating[idx];

                return (
                  <div
                    key={idx}
                    className="group flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-primary/20 hover:bg-primary/5 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 group-hover:bg-white group-hover:text-primary transition-colors">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">
                          PKR {tx.amount.toLocaleString()}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(tx.date).toLocaleDateString()}</span>
                          <span className="text-gray-300">|</span>
                          <span>{tx.type}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 md:mt-0 flex items-center gap-3">
                      {currentReceiptUrl ? (
                        <a
                          href={getFileUrl(currentReceiptUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                        >
                          <Download className="w-4 h-4 text-primary" />
                          Download Slip
                        </a>
                      ) : (
                        <button
                          onClick={() => handleGenerate(idx)}
                          disabled={isGenerating}
                          className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-bold hover:bg-primary/20 transition-all disabled:opacity-50"
                        >
                          {isGenerating ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3 h-3" />
                          )}
                          {isGenerating ? "Generating..." : "Generate Slip"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No transactions recorded for this period.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs">
          <div className="text-gray-500">
            Total Invoiced:{" "}
            <span className="font-bold text-gray-800">
              PKR {record.totalAmount.toLocaleString()}
            </span>
          </div>
          <div className="text-primary font-bold">
            Paid: PKR {record.paidAmount.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeeHistoryModal;
