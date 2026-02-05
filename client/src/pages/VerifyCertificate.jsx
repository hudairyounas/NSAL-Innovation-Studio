import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "../api/axios";

const VerifyCertificate = () => {
  const { id } = useParams();
  const [manualId, setManualId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      handleVerify(id);
    }
  }, [id]);

  const handleVerify = async (certId) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await axios.get(`/certificates/verify/${certId}`);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.msg || "Verification failed");
      setResult(err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (manualId) handleVerify(manualId);
  };

  return (
    <div className="min-h-screen bg-slate-900 py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-white mb-4">
            Certificate Verification
          </h1>
          <p className="text-slate-400">
            Enter the unique Certificate ID to verify its authenticity.
          </p>
        </div>

        <div className="bg-slate-800 p-8 rounded-3xl shadow-2xl border border-slate-700 mb-8">
          <form onSubmit={onSubmit} className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="e.g. NSAL-1712345678-123"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-600 rounded-2xl px-6 py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-10 rounded-2xl transition-all active:scale-95 disabled:bg-blue-400"
            >
              {loading ? "Verifying..." : "Verify Now"}
            </button>
          </form>
        </div>

        {loading && (
          <div className="text-center text-blue-400 animate-pulse text-lg">
            Searching our secure database...
          </div>
        )}

        {result && (
          <div
            className={`p-8 rounded-3xl border ${
              result.valid
                ? "bg-green-900/20 border-green-500/50"
                : "bg-red-900/20 border-red-500/50"
            }`}
          >
            <div className="flex items-center mb-6">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${
                  result.valid ? "bg-green-500" : "bg-red-500"
                }`}
              >
                {result.valid ? (
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                )}
              </div>
              <div>
                <h2
                  className={`text-2xl font-bold ${
                    result.valid ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {result.valid ? "Verified Authentic" : "Verification Failed"}
                </h2>
                <p className="text-slate-400">
                  {result.msg ||
                    (result.valid
                      ? "This certificate is valid and recognized by NSAL Innovation Studio."
                      : "No valid record found.")}
                </p>
              </div>
            </div>

            {result.valid && result.certificate && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 p-6 bg-slate-900/50 rounded-2xl border border-slate-700">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-500 mb-1">
                    Student Name
                  </label>
                  <p className="text-white font-semibold text-lg">
                    {result.certificate.studentName}
                  </p>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-500 mb-1">
                    Course Title
                  </label>
                  <p className="text-white font-semibold text-lg">
                    {result.certificate.courseTitle}
                  </p>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-500 mb-1">
                    Issue Date
                  </label>
                  <p className="text-white font-semibold text-lg">
                    {new Date(
                      result.certificate.issueDate
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-slate-500 mb-1">
                    Certificate ID
                  </label>
                  <p className="text-white font-mono">
                    {result.certificate.certificateId}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyCertificate;
