import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  CheckCircle,
  User,
  Mail,
  Lock,
  Phone,
  CreditCard,
  GraduationCap,
  MapPin,
  Camera,
  ChevronRight,
  ChevronLeft,
  Info,
  AlertTriangle,
} from "lucide-react";

const Admission = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submissionStep, setSubmissionStep] = useState(1); // 1: Form, 2: Verification, 3: Success
  const [verificationCode, setVerificationCode] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    fatherName: "",
    dob: "",
    gender: "",
    phone: "",
    secondaryPhone: "",
    cnic: "",
    qualification: "",
    lastInstitute: "",
    course: "",
    message: "",
    permanentAddress: "",
    currentAddress: "",
    image: null,
    cnicFront: null,
    cnicBack: null,
    educationalCertificate: null,
    formB: null,
    // Fee Payer fields
    feePayer: "student",
    guardianName: "",
    guardianEmail: "",
    guardianPhone: "",
    guardianRelationship: "Father",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get("/courses");
        setCourses(res.data);
      } catch (err) {
        console.error("Error fetching courses:", err);
      }
    };
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, [field]: "File size must be less than 5MB" });
        return;
      }
      setFormData({ ...formData, [field]: file });
      setErrors({ ...errors, [field]: null });
      if (field === "image") {
        setPreviewImage(URL.createObjectURL(file));
      }
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    if (step === 1) {
      if (!formData.email) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        newErrors.email = "Invalid email format";

      if (!formData.password) newErrors.password = "Password is required";
      else if (formData.password.length < 8)
        newErrors.password = "Minimum 8 characters";

      if (formData.password !== formData.confirmPassword)
        newErrors.confirmPassword = "Passwords do not match";
    }
    if (step === 2) {
      if (!formData.name) newErrors.name = "Full Name is required";
      if (!formData.fatherName)
        newErrors.fatherName = "Father's Name is required";
      if (!formData.dob) newErrors.dob = "Date of Birth is required";
      if (!formData.gender) newErrors.gender = "Gender is required";
    }
    if (step === 3) {
      if (!formData.phone) newErrors.phone = "Phone is required";
      else if (!/^03[0-9]{2}-[0-9]{7}$/.test(formData.phone))
        newErrors.phone = "Format: 03xx-xxxxxxx";
    }
    if (step === 4) {
      if (!formData.cnic) newErrors.cnic = "CNIC is required";
      else if (!/^[0-9]{5}-[0-9]{7}-[0-9]$/.test(formData.cnic))
        newErrors.cnic = "Format: xxxxx-xxxxxxx-x";
    }
    if (step === 5) {
      if (!formData.qualification)
        newErrors.qualification = "Qualification is required";
      if (!formData.lastInstitute)
        newErrors.lastInstitute = "Last Institute is required";
    }
    if (step === 6) {
      if (!formData.course) newErrors.course = "Please select a course";
    }
    if (step === 7) {
      if (!formData.permanentAddress)
        newErrors.permanentAddress = "Permanent Address is required";
      if (!formData.currentAddress)
        newErrors.currentAddress = "Current Address is required";
    }
    if (step === 8) {
      if (!formData.cnicFront)
        newErrors.cnicFront = "CNIC Front copy is required";
      if (!formData.cnicBack) newErrors.cnicBack = "CNIC Back copy is required";
    }
    if (step === 9) {
      if (formData.feePayer === "guardian") {
        if (!formData.guardianName)
          newErrors.guardianName = "Guardian Name is required";
        if (!formData.guardianEmail)
          newErrors.guardianEmail = "Guardian Email is required";
        if (!formData.guardianPhone)
          newErrors.guardianPhone = "Guardian Phone is required";
      }
    }
    if (step === 10) {
      if (!formData.image) newErrors.image = "Profile picture is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const prevStep = () => setActiveStep((prev) => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(10)) return;

    setLoading(true);
    try {
      const form = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key !== "confirmPassword") {
          form.append(key, formData[key]);
        }
      });

      await api.post("/students", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmittedEmail(formData.email);
      setSubmissionStep(2);
    } catch (error) {
      console.error("Error submitting form:", error);
      alert(error.response?.data?.msg || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/students/verify", {
        email: submittedEmail,
        code: verificationCode,
      });
      setSubmissionStep(3);
    } catch (error) {
      console.error("Error verifying:", error);
      alert(error.response?.data?.msg || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: "Account", icon: Lock },
    { title: "Personal", icon: User },
    { title: "Contact", icon: Phone },
    { title: "Identity", icon: CreditCard },
    { title: "Academics", icon: GraduationCap },
    { title: "Course", icon: Info },
    { title: "Address", icon: MapPin },
    { title: "Docs", icon: CreditCard },
    { title: "Review", icon: Camera },
  ];

  if (submissionStep === 3) {
    return (
      <div className="pt-32 pb-20 px-4 min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-green-100"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Application Verified!
          </h2>
          <p className="text-gray-600 mb-8">
            Your email has been verified and your admission application for NSAL
            Innovation Studio is being processed by our team.
          </p>
          <button
            onClick={() => (window.location.href = "/")}
            className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-lg hover:shadow-primary/30 transition-all"
          >
            Go to Homepage
          </button>
        </motion.div>
      </div>
    );
  }

  if (submissionStep === 2) {
    return (
      <div className="pt-32 pb-20 px-4 min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-blue-50"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-primary mb-2">
              Verify Your Email
            </h2>
            <p className="text-gray-500 text-sm">
              We sent a 6-digit code to <strong>{submittedEmail}</strong>
            </p>
          </div>
          <form onSubmit={handleVerify} className="space-y-6">
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="000000"
              className="w-full text-center text-3xl tracking-[1em] px-4 py-4 rounded-xl border-2 border-gray-100 focus:border-primary outline-none transition-all font-mono"
              maxLength={6}
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                "Verify Application"
              )}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
            Student Admission
          </h1>
          <p className="text-lg text-gray-600">
            Apply to NSAL Innovation Studio and start your tech journey
          </p>
        </div>

        {/* Stepper */}
        <div className="hidden md:flex justify-between items-center mb-12 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          {steps.map((s, i) => (
            <div key={i} className="flex flex-col items-center relative flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 z-10 ${
                  activeStep === i + 1
                    ? "bg-primary text-white shadow-lg ring-4 ring-primary/20"
                    : activeStep > i + 1
                    ? "bg-green-500 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {activeStep > i + 1 ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <s.icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-[10px] sm:text-xs mt-2 font-semibold ${
                  activeStep === i + 1 ? "text-primary" : "text-gray-400"
                }`}
              >
                {s.title}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`absolute top-5 -right-1/2 w-full h-[2px] ${
                    activeStep > i + 1 ? "bg-green-500" : "bg-gray-100"
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile Stepper */}
        <div className="md:hidden flex items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold">
              {activeStep}
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">
                Step {activeStep} of 8
              </p>
              <p className="font-bold text-gray-900">
                {steps[activeStep - 1].title}
              </p>
            </div>
          </div>
          <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${(activeStep / 9) * 100}%` }}
            ></div>
          </div>
        </div>

        <motion.div
          className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
          layout
        >
          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {/* Step 1: Account Setup */}
              {activeStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.email
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                        placeholder="your@email.com"
                      />
                      {errors.email && (
                        <p className="text-xs text-red-500 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> {errors.email}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.password
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                        placeholder="Create password"
                      />
                      {errors.password && (
                        <p className="text-xs text-red-500 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />{" "}
                          {errors.password}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Confirm Password <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.confirmPassword
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                        placeholder="Confirm your password"
                      />
                      {errors.confirmPassword && (
                        <p className="text-xs text-red-500 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />{" "}
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Personal Info */}
              {activeStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.name
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                        placeholder="As per CNIC"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-500">{errors.name}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Father's Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fatherName"
                        value={formData.fatherName}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.fatherName
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                        placeholder="Father's full name"
                      />
                      {errors.fatherName && (
                        <p className="text-xs text-red-500">
                          {errors.fatherName}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Date of Birth <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.dob
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.dob && (
                        <p className="text-xs text-red-500">{errors.dob}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Gender <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.gender
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors.gender && (
                        <p className="text-xs text-red-500">{errors.gender}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Contact Info */}
              {activeStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Primary Phone <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="0300-1234567"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.phone
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-500">{errors.phone}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Secondary Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        name="secondaryPhone"
                        value={formData.secondaryPhone}
                        onChange={handleChange}
                        placeholder="03xx-xxxxxxx"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none border-gray-50 focus:border-primary focus:bg-white bg-gray-50`}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Identity */}
              {activeStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6 text-center"
                >
                  <CreditCard className="w-16 h-16 text-primary mx-auto mb-4" />
                  <div className="max-w-md mx-auto space-y-2">
                    <label className="text-sm font-bold text-gray-700">
                      CNIC Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="cnic"
                      value={formData.cnic}
                      onChange={handleChange}
                      placeholder="35202-1234567-1"
                      className={`w-full text-center text-xl px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                        errors.cnic
                          ? "border-red-500"
                          : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                      }`}
                    />
                    <p className="text-[10px] text-gray-400">
                      Please provide a valid 13-digit CNIC with dashes
                    </p>
                    {errors.cnic && (
                      <p className="text-xs text-red-500">{errors.cnic}</p>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Step 5: Academics */}
              {activeStep === 5 && (
                <motion.div
                  key="step5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Highest Qualification{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleChange}
                        placeholder="e.g. Matric, FSC, BSCS"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.qualification
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.qualification && (
                        <p className="text-xs text-red-500">
                          {errors.qualification}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Last Attended Institute{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastInstitute"
                        value={formData.lastInstitute}
                        onChange={handleChange}
                        placeholder="School/College/University Name"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.lastInstitute
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.lastInstitute && (
                        <p className="text-xs text-red-500">
                          {errors.lastInstitute}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 6: Course Details */}
              {activeStep === 6 && (
                <motion.div
                  key="step6"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Select Desired Course{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="course"
                        value={formData.course}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.course
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      >
                        <option value="">Select a Course</option>
                        {courses.map((c) => (
                          <option key={c._id} value={c.title}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      {errors.course && (
                        <p className="text-xs text-red-500">{errors.course}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Additional Message (Optional)
                      </label>
                      <textarea
                        name="message"
                        rows="3"
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-4 py-4 rounded-xl border-2 border-gray-50 focus:border-primary focus:bg-white bg-gray-50 transition-all outline-none resize-none"
                        placeholder="Anything else you'd like us to know?"
                      ></textarea>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 7: Address */}
              {activeStep === 7 && (
                <motion.div
                  key="step7"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Permanent Address{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="permanentAddress"
                        value={formData.permanentAddress}
                        onChange={handleChange}
                        placeholder="Address as per CNIC"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.permanentAddress
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.permanentAddress && (
                        <p className="text-xs text-red-500">
                          {errors.permanentAddress}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-700">
                        Current Residence Address{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="currentAddress"
                        value={formData.currentAddress}
                        onChange={handleChange}
                        placeholder="Where you currently live"
                        className={`w-full px-4 py-4 rounded-xl border-2 transition-all outline-none ${
                          errors.currentAddress
                            ? "border-red-500"
                            : "border-gray-50 focus:border-primary focus:bg-white bg-gray-50"
                        }`}
                      />
                      {errors.currentAddress && (
                        <p className="text-xs text-red-500">
                          {errors.currentAddress}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 8: Document Uploads */}
              {activeStep === 8 && (
                <motion.div
                  key="step8"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">
                      Document Verification
                    </h3>
                    <p className="text-sm text-gray-500">
                      Please upload clear scanned copies of your documents.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 p-4 border-2 border-dashed border-gray-100 rounded-2xl hover:border-primary/30 transition-all">
                      <label className="text-sm font-bold text-gray-700 block">
                        CNIC Front Copy <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "cnicFront")}
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                      />
                      {formData.cnicFront && (
                        <p className="text-[10px] text-green-600 font-medium">
                          ✓ Uploaded: {formData.cnicFront.name}
                        </p>
                      )}
                      {errors.cnicFront && (
                        <p className="text-xs text-red-500">
                          {errors.cnicFront}
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 p-4 border-2 border-dashed border-gray-100 rounded-2xl hover:border-primary/30 transition-all">
                      <label className="text-sm font-bold text-gray-700 block">
                        CNIC Back Copy <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "cnicBack")}
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                      />
                      {formData.cnicBack && (
                        <p className="text-[10px] text-green-600 font-medium">
                          ✓ Uploaded: {formData.cnicBack.name}
                        </p>
                      )}
                      {errors.cnicBack && (
                        <p className="text-xs text-red-500">
                          {errors.cnicBack}
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 p-4 border-2 border-dashed border-gray-100 rounded-2xl hover:border-primary/30 transition-all md:col-span-2">
                      <label className="text-sm font-bold text-gray-700 block">
                        Educational Certificate (Optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          handleFileChange(e, "educationalCertificate")
                        }
                        className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                      />
                      {formData.educationalCertificate && (
                        <p className="text-[10px] text-green-600 font-medium">
                          ✓ Uploaded: {formData.educationalCertificate.name}
                        </p>
                      )}
                      {errors.educationalCertificate && (
                        <p className="text-xs text-red-500">
                          {errors.educationalCertificate}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 9: Fee Payer Selection */}
              {activeStep === 9 && (
                <motion.div
                  key="step9"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-6"
                >
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">
                      Fee Payer Selection
                    </h3>
                    <p className="text-sm text-gray-500">
                      Who will be responsible for your fee payments?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div
                      onClick={() =>
                        setFormData({ ...formData, feePayer: "student" })
                      }
                      className={`p-6 border-2 rounded-2xl cursor-pointer transition-all ${
                        formData.feePayer === "student"
                          ? "border-primary bg-primary/5"
                          : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <User
                        className={`w-8 h-8 mb-2 ${
                          formData.feePayer === "student"
                            ? "text-primary"
                            : "text-gray-400"
                        }`}
                      />
                      <h4 className="font-bold">Self (Student)</h4>
                      <p className="text-xs text-gray-500">
                        I will pay my own fees
                      </p>
                    </div>
                    <div
                      onClick={() =>
                        setFormData({ ...formData, feePayer: "guardian" })
                      }
                      className={`p-6 border-2 rounded-2xl cursor-pointer transition-all ${
                        formData.feePayer === "guardian"
                          ? "border-primary bg-primary/5"
                          : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <Users
                        className={`w-8 h-8 mb-2 ${
                          formData.feePayer === "guardian"
                            ? "text-primary"
                            : "text-gray-400"
                        }`}
                      />
                      <h4 className="font-bold">Guardian</h4>
                      <p className="text-xs text-gray-500">
                        My parent/guardian will pay
                      </p>
                    </div>
                  </div>

                  {formData.feePayer === "guardian" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-gray-50 rounded-2xl border border-gray-100"
                    >
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700">
                          Guardian Name
                        </label>
                        <input
                          type="text"
                          name="guardianName"
                          value={formData.guardianName}
                          onChange={handleChange}
                          placeholder="Full Name"
                          className="w-full px-4 py-2 rounded-lg border border-gray-200"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700">
                          Guardian Email
                        </label>
                        <input
                          type="email"
                          name="guardianEmail"
                          value={formData.guardianEmail}
                          onChange={handleChange}
                          placeholder="Email Address"
                          className="w-full px-4 py-2 rounded-lg border border-gray-200"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700">
                          Guardian Phone
                        </label>
                        <input
                          type="tel"
                          name="guardianPhone"
                          value={formData.guardianPhone}
                          onChange={handleChange}
                          placeholder="03xx-xxxxxxx"
                          className="w-full px-4 py-2 rounded-lg border border-gray-200"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-700">
                          Relationship
                        </label>
                        <select
                          name="guardianRelationship"
                          value={formData.guardianRelationship}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg border border-gray-200"
                        >
                          <option value="Father">Father</option>
                          <option value="Mother">Mother</option>
                          <option value="Guardian">Guardian</option>
                        </select>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* Step 10: Review */}
              {activeStep === 10 && (
                <motion.div
                  key="step10"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-8 space-y-8"
                >
                  <div className="flex flex-col items-center gap-4 py-4">
                    <div
                      className={`w-32 h-32 rounded-full border-4 ${
                        errors.image ? "border-red-500" : "border-primary/20"
                      } overflow-hidden relative group cursor-pointer bg-gray-100`}
                    >
                      {previewImage ? (
                        <img
                          src={previewImage}
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                          <Camera className="w-8 h-8" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "image")}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-[10px] py-1 text-center font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        Upload Photo
                      </div>
                    </div>
                    {errors.image && (
                      <p className="text-xs text-red-500">{errors.image}</p>
                    )}
                    <div className="text-center">
                      <h3 className="font-bold text-gray-900">
                        Upload Profile Picture
                      </h3>
                      <p className="text-xs text-gray-400">
                        JPG, PNG or WEBP (Max 5MB)
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                    <h3 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                      <Info className="w-4 h-4" /> Application Summary
                    </h3>
                    <div className="grid grid-cols-2 gap-y-3 text-xs">
                      <div className="text-gray-400">Student Name:</div>
                      <div className="font-bold text-gray-900">
                        {formData.name}
                      </div>
                      <div className="text-gray-400">CNIC:</div>
                      <div className="font-bold text-gray-900">
                        {formData.cnic}
                      </div>
                      <div className="text-gray-400">Course Selected:</div>
                      <div className="font-bold text-gray-900">
                        {formData.course}
                      </div>
                      <div className="text-gray-400">Payer:</div>
                      <div className="font-bold text-gray-900 uppercase">
                        {formData.feePayer}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              {activeStep > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center gap-2 px-6 py-3 text-gray-500 font-bold hover:text-gray-900 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" /> Back
                </button>
              ) : (
                <div></div>
              )}

              {activeStep < 10 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center gap-2 px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                >
                  Next Step <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-xl font-bold shadow-lg shadow-green-200 hover:shadow-green-300 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Submit Application
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Admission;
