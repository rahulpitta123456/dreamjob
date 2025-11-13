// src/pages/ApplyForm.jsx
import React, { useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./ApplyForm.css";

const ApplyForm = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { token, api } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    skills: "",
    coverLetter: "",
    alternateEmail: "",
    alternatePhone: "",
    resume: null,
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, resume: file }));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "application/pdf" || file.type.includes("msword") || file.type.includes("officedocument"))) {
      setFormData((prev) => ({ ...prev, resume: file }));
      // Trigger file input visually
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      document.getElementById("resume-input").files = dataTransfer.files;
    } else {
      setMessage("Please upload a PDF or Word document.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Please login first to apply for jobs.");
      return navigate("/login");
    }
    if (!formData.resume) {
      return setMessage("Please upload your resume!");
    }

    try {
      setLoading(true);
      setMessage("");

      const data = new FormData();
      data.append("resume", formData.resume);
      data.append("skills", formData.skills);
      data.append("coverLetter", formData.coverLetter);
      data.append("alternateEmail", formData.alternateEmail);
      data.append("alternatePhone", formData.alternatePhone);

      await api.post(`/applications/apply/${jobId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("Application submitted successfully!");
      setTimeout(() => navigate("/my-applications"), 1500);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Failed to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="applyform-section">
      <div className="applyform-container">
        <div className="applyform-card">
          <h2 className="applyform-title">Apply for Job</h2>
          <p className="applyform-subtitle">Fill in your details to submit your application</p>

          <form onSubmit={handleSubmit} className="applyform-form">
            <div className="form-group required">
              <label className="form-label">Skills (comma separated)</label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                required
                placeholder="React, Node.js, Python"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cover Letter</label>
              <textarea
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleChange}
                rows="5"
                placeholder="Tell us why you're the perfect fit..."
                className="form-textarea"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Alternate Email</label>
              <input
                type="email"
                name="alternateEmail"
                value={formData.alternateEmail}
                onChange={handleChange}
                placeholder="you@example.com"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Alternate Phone</label>
              <input
                type="text"
                name="alternatePhone"
                value={formData.alternatePhone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                className="form-input"
              />
            </div>

            <div className="form-group required">
              <label className="form-label">Upload Resume (PDF/DOC)</label>
              <div
                className={`file-upload-wrapper ${dragOver ? "dragover" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="resume-input"
                  accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="file-upload-input"
                  required
                />
                <label htmlFor="resume-input" className="file-upload-label">
                  {formData.resume
                    ? formData.resume.name
                    : "Drop your resume here or click to browse"}
                </label>
              </div>
              {formData.resume && <p className="file-name">{formData.resume.name}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`submit-btn ${loading ? "loading" : ""}`}
            >
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </form>

          {message && <p className="applyform-message">{message}</p>}
        </div>
      </div>
    </section>
  );
};

export default ApplyForm;