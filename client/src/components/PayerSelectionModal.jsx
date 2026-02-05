import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Users,
  Mail,
  Phone,
  Heart,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import api from "../api/axios";

const PayerSelectionModal = ({ isOpen, onClose, onCompletion }) => {
  const [step, setStep] = useState(1); // 1: Selection, 2: Guardian Form, 3: Success
  const [payerType, setPayerType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [guardianDetails, setGuardianDetails] = useState({
    name: "",
    email: "",
    phone: "",
    relationship: "Father",
  });
  const [errors, setErrors] = useState({});

  const handleSelection = (type) => {
    setPayerType(type);
    if (type === "student") {
      submitPayerSelection("student");
    } else {
      setStep(2);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!guardianDetails.name) newErrors.name = "Full Name is required";
    if (!guardianDetails.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(guardianDetails.email))
      newErrors.email = "Invalid email format";
    if (!guardianDetails.phone) newErrors.phone = "Phone is required";
    else if (!/^03[0-9]{2}-[0-9]{7}$/.test(guardianDetails.phone))
      newErrors.phone = "Format: 03xx-xxxxxxx";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitPayerSelection = async (type, details = null) => {
    setLoading(true);
    try {
      await api.post("/students/payer-selection", {
        payerType: type,
        guardianDetails: details,
      });
      setStep(3);
    } catch (error) {
      console.error("Error saving payer selection:", error);
      alert(error.response?.data?.msg || "Failed to save selection");
    } finally {
      setLoading(false);
    }
  };

  const handleGuardianSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      submitPayerSelection("guardian", guardianDetails);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-lg w-full border border-gray-100"
        >
          {/* Step 1: Selection */}
          {step === 1 && (
            <div className="p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Fee Payer Selection
                </h2>
                <p className="text-gray-500 mt-2">
                  Who will be responsible for the fee payments?
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={() => handleSelection("student")}
                  className="flex items-center p-6 border-2 border-gray-100 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">Self (Student)</h3>
                    <p className="text-sm text-gray-500">
                      I will pay my own fees
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>

                <button
                  onClick={() => handleSelection("guardian")}
                  className="flex items-center p-6 border-2 border-gray-100 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
                >
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">Guardian</h3>
                    <p className="text-sm text-gray-500">
                      My parent/guardian will pay my fees
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Guardian Form */}
          {step === 2 && (
            <div className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900">
                  Guardian Details
                </h2>
                <p className="text-gray-500 mt-2">
                  Required for notifications and receipts
                </p>
              </div>

              <form onSubmit={handleGuardianSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all outline-none ${
                        errors.name
                          ? "border-red-500 bg-red-50"
                          : "border-gray-50 focus:border-primary bg-gray-50"
                      }`}
                      placeholder="Enter guardian's full name"
                      value={guardianDetails.name}
                      onChange={(e) =>
                        setGuardianDetails({
                          ...guardianDetails,
                          name: e.target.value,
                        })
                      }
                    />
                  </div>
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all outline-none ${
                        errors.email
                          ? "border-red-500 bg-red-50"
                          : "border-gray-50 focus:border-primary bg-gray-50"
                      }`}
                      placeholder="guardian@example.com"
                      value={guardianDetails.email}
                      onChange={(e) =>
                        setGuardianDetails({
                          ...guardianDetails,
                          email: e.target.value,
                        })
                      }
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700">
                      Phone
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="tel"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all outline-none ${
                          errors.phone
                            ? "border-red-500 bg-red-50"
                            : "border-gray-50 focus:border-primary bg-gray-50"
                        }`}
                        placeholder="0300-1234567"
                        value={guardianDetails.phone}
                        onChange={(e) =>
                          setGuardianDetails({
                            ...guardianDetails,
                            phone: e.target.value,
                          })
                        }
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700">
                      Relationship
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-50 focus:border-primary bg-gray-50 outline-none transition-all"
                      value={guardianDetails.relationship}
                      onChange={(e) =>
                        setGuardianDetails({
                          ...guardianDetails,
                          relationship: e.target.value,
                        })
                      }
                    >
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Guardian">Guardian</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-4 border-2 border-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/30 hover:shadow-primary/40 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Save Details"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Setup Complete!
              </h2>
              <p className="text-gray-500 mb-8">
                Your fee payer preferences have been saved. You can now access
                your dashboard.
              </p>
              <button
                onClick={onCompletion}
                className="w-full py-4 bg-green-600 text-white rounded-2xl font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition-all"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default PayerSelectionModal;
