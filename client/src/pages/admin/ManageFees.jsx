import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import {
  DollarSign,
  TrendingUp,
  AlertCircle,
  Search,
  Download,
  Plus,
  Filter,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import FeePaymentModal from "./FeePaymentModal";
import AssignFeeModal from "./AssignFeeModal";
import FeeStructureModal from "./FeeStructureModal";
import FeeHistoryModal from "./FeeHistoryModal";

const ManageFees = () => {
  const [activeTab, setActiveTab] = useState("overview"); // overview, structures
  const [fees, setFees] = useState([]);
  const [structures, setStructures] = useState([]);
  const [stats, setStats] = useState({
    totalCollected: 0,
    statusCounts: [],
    totalPending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedFee, setSelectedFee] = useState(null);
  const [historyRecord, setHistoryRecord] = useState(null);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    fetchFees();
    fetchStats();
    fetchStructures();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await api.get("/fees");
      setFees(res.data);
    } catch (err) {
      console.error("Error fetching fees:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get("/fees/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchStructures = async () => {
    try {
      const res = await api.get("/fees/structures");
      setStructures(res.data);
    } catch (err) {
      console.error("Error fetching structures:", err);
    }
  };

  // Derived calculations
  const filteredFees = fees.filter((record) => {
    const matchesSearch =
      (record.student?.name?.toLowerCase() || "").includes(
        searchTerm.toLowerCase()
      ) ||
      (record.course?.title?.toLowerCase() || "").includes(
        searchTerm.toLowerCase()
      );
    const matchesStatus =
      filterStatus === "All" || record.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 mt-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Fee Management</h1>
          <p className="text-gray-500">
            Track payments, pending dues, and revenue analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setShowAssignModal(true)}
          >
            <Plus className="w-4 h-4" /> Assign Fee
          </button>
          <button
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={() => setShowStructureModal(true)}
          >
            New Structure
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          className={`px-6 py-3 text-sm font-bold transition-colors ${
            activeTab === "overview"
              ? "text-primary border-b-2 border-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
          onClick={() => setActiveTab("overview")}
        >
          Fee Overview
        </button>
        <button
          className={`px-6 py-3 text-sm font-bold transition-colors ${
            activeTab === "structures"
              ? "text-primary border-b-2 border-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
          onClick={() => setActiveTab("structures")}
        >
          Fee Structures
        </button>
      </div>

      {activeTab === "overview" ? (
        <>
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Collected</p>
                <h3 className="text-2xl font-bold text-gray-800">
                  PKR {stats.totalCollected.toLocaleString()}
                </h3>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Pending Dues</p>
                <h3 className="text-2xl font-bold text-gray-800">
                  PKR {stats.totalPending.toLocaleString()}
                </h3>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Collection Rate</p>
                <h3 className="text-2xl font-bold text-gray-800">
                  {stats.totalCollected + stats.totalPending > 0
                    ? Math.round(
                        (stats.totalCollected /
                          (stats.totalCollected + stats.totalPending)) *
                          100
                      )
                    : 0}
                  %
                </h3>
              </div>
            </div>
          </div>

          {/* Filters & Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search student or course..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50 text-gray-500 text-sm">
                  <tr>
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Course / Period</th>
                    <th className="px-6 py-4 font-medium">Fee Status</th>
                    <th className="px-6 py-4 font-medium">Paid / Total</th>
                    <th className="px-6 py-4 font-medium">History</th>
                    <th className="px-6 py-4 font-medium text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-8">
                        Loading...
                      </td>
                    </tr>
                  ) : filteredFees.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-8 text-gray-500"
                      >
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    filteredFees.map((record) => (
                      <tr
                        key={record._id}
                        className="hover:bg-gray-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">
                            {record.student?.name || "Unknown"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {record.student?.email}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-700">
                            {record.course?.title}
                          </div>
                          <div className="text-[10px] text-gray-400 uppercase font-bold">
                            {record.feePeriod || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-bold ${
                              record.status === "Paid"
                                ? "bg-green-100 text-green-700"
                                : record.status === "Overdue"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="font-bold text-gray-800">
                            {record.paidAmount.toLocaleString()}
                          </span>
                          <span className="text-gray-400">
                            {" "}
                            / {record.totalAmount.toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => setHistoryRecord(record)}
                            className="text-gray-400 hover:text-primary transition-colors p-1"
                            title="View Transaction History"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            className="text-primary hover:bg-primary/5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                            onClick={() => setSelectedFee(record)}
                          >
                            Record Payment
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {structures.map((structure) => (
            <div
              key={structure._id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-1 rounded-full uppercase">
                    {structure.feeType}
                  </span>
                  <span className="text-sm font-bold text-gray-800">
                    PKR {structure.amount.toLocaleString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {structure.title}
                </h3>
                <p className="text-xs text-gray-500 mb-4">
                  Course: {structure.course?.title} | Batch: {structure.batch}
                </p>
                {structure.description && (
                  <p className="text-xs text-gray-600 italic line-clamp-2">
                    {structure.description}
                  </p>
                )}
              </div>
              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">
                  Late Fee: PKR {structure.lateFee}
                </span>
                <button
                  className="text-xs font-bold text-primary hover:underline"
                  onClick={() => setShowAssignModal(true)}
                >
                  Assign to Student
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={() => setShowStructureModal(true)}
            className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:border-primary/30 hover:bg-primary/5 transition-all group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-gray-500 group-hover:text-primary transition-colors">
              Create New Structure
            </span>
          </button>
        </div>
      )}
      {/* Payment Modal */}
      {/* Modals */}
      <AnimatePresence>
        {selectedFee && (
          <FeePaymentModal
            record={selectedFee}
            onClose={() => setSelectedFee(null)}
            onPaymentSuccess={() => {
              fetchFees();
              fetchStats();
            }}
          />
        )}

        {historyRecord && (
          <FeeHistoryModal
            record={historyRecord}
            onClose={() => setHistoryRecord(null)}
          />
        )}

        {showStructureModal && (
          <FeeStructureModal
            onClose={() => setShowStructureModal(false)}
            onSuccess={() => {
              fetchStructures();
            }}
          />
        )}

        {showAssignModal && (
          <AssignFeeModal
            structures={structures}
            onClose={() => setShowAssignModal(false)}
            onAssignSuccess={() => {
              fetchFees();
              fetchStats();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageFees;
