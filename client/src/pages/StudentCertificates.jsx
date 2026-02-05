import { useEffect, useState } from "react";
import axios from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getFileUrl } from "../utils/fileUrl";

const StudentCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const studentId =
    user?.studentId || user?.referenceId?._id || user?.referenceId || user?._id;

  useEffect(() => {
    if (studentId) {
      fetchCertificates();
    }
  }, [studentId]);

  const fetchCertificates = async () => {
    try {
      const res = await axios.get(`/certificates/student/${studentId}`);
      setCertificates(res.data);
    } catch (err) {
      console.error("Error fetching certificates:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 shadow-sm">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          My Certificates
        </h2>

        {certificates.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow-md text-center">
            <p className="text-gray-600">
              You haven't been issued any certificates yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {certificates.map((cert) => (
              <div
                key={cert._id}
                className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 flex flex-col"
              >
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-blue-900 mb-2">
                    {cert.courseTitle}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Issued on: {new Date(cert.issueDate).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-400 mb-2">
                    ID: {cert.certificateId}
                  </p>
                  <span
                    className={`px-2 py-1 text-xs rounded-full font-medium ${
                      cert.status === "Issued"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {cert.status}
                  </span>
                </div>
                <div className="mt-6">
                  <a
                    href={getFileUrl(cert.pdfUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentCertificates;
