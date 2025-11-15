// src/pages/ApplyForm.jsx
import React, { useState, useContext, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./ApplyForm.css";

const ApplyForm = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { token, api, user } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [error, setError] = useState("");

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

  // Fetch job
  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId) return setError("Invalid job ID.");

      try {
        const res = await api.get(`/jobs/${jobId}`);
        const jobData = res.data.job || res.data;
        setJob(jobData);

        // Auto-fill user skills
        if (user?.skills?.length > 0) {
          setFormData(prev => ({ ...prev, skills: user.skills.join(", ") }));
        }
      } catch (err) {
        setError(err.response?.data?.message || "Job not found.");
      } finally {
        setLoadingJob(false);
      }
    };
    fetchJob();
  }, [jobId, api, user?.skills]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFormData(prev => ({ ...prev, resume: file }));
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === "application/pdf" || file.type.includes("msword"))) {
      setFormData(prev => ({ ...prev, resume: file }));
      const dt = new DataTransfer();
      dt.items.add(file);
      document.getElementById("resume-input").files = dt.files;
    } else {
      setMessage("Please upload PDF or Word.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return navigate("/login");
    if (!formData.resume) return setMessage("Resume required!");

    try {
      setLoading(true);
      const data = new FormData();
      data.append("resume", formData.resume);
      data.append("skills", formData.skills);
      data.append("coverLetter", formData.coverLetter);
      data.append("alternateEmail", formData.alternateEmail);
      data.append("alternatePhone", formData.alternatePhone);

      await api.post(`/applications/apply/${jobId}`, data);
      setMessage("Applied!");
      setTimeout(() => navigate("/my-applications"), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingJob) return <div className="loading">Loading...</div>;
  if (error || !job) return <div className="error">Job not found: {error}</div>;

  return (
    <section className="applyform-section">
      <div className="applyform-container">

        {/* JOB DETAILS */}
        <div className="job-details-card">
          <h3 className="job-title">{job.title}</h3>
          <p className="job-company">{job.company}</p>

          <div className="job-grid">
            <div className="job-item">
              <strong>Location</strong>
              <span>{job.location || "Not specified"}</span>
            </div>
            <div className="job-item">
              <strong>Type</strong>
              <span>{job.employmentType || "Full-time"}</span>
            </div>
            <div className="job-item">
              <strong>Experience</strong>
              <span>{job.experienceRequired || "Any"}</span>
            </div>
            <div className="job-item">
              <strong>Salary</strong>
              <span>{job.salaryRange || "Not disclosed"}</span>
            </div>
          </div>

          {job.skills && job.skills.length > 0 && (
            <div className="job-skills">
              <strong>Required Skills:</strong>
              <div className="skills-tags">
                {job.skills.map((s, i) => (
                  <span key={i} className="skill-tag">{s}</span>
                ))}
              </div>
            </div>
          )}

          {job.description && (
            <div className="job-desc">
              <strong>Description:</strong>
              <p>{job.description}</p>
            </div>
          )}

          <small className="job-posted">
            Posted by: {job.postedBy || "Unknown"} | ID: {job._id}
          </small>
        </div>

        {/* APPLY FORM */}
        <div className="applyform-card">
          <h2 className="applyform-title">Apply Now</h2>
          <p className="applyform-subtitle">Submit your application</p>

          <form onSubmit={handleSubmit} className="applyform-form">
            <div className="form-group required">
              <label className="form-label">Your Skills</label>
              <input
                type="text"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                required
                placeholder="java, python"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cover Letter</label>
              <textarea
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleChange}
                rows="4"
                placeholder="Why hire you?"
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
                className="form-input"
              />
            </div>

            <div className="form-group required">
              <label className="form-label">Resume (PDF/DOC)</label>
              <div
                className={`file-upload-wrapper ${dragOver ? "dragover" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="resume-input"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  required
                />
                <label htmlFor="resume-input" className="file-upload-label">
                  {formData.resume ? formData.resume.name : "Drop resume"}
                </label>
              </div>
            </div>

            <button type="submit" disabled={loading} className={`submit-btn ${loading ? "loading" : ""}`}>
              {loading ? "Submitting..." : "Apply Now"}
            </button>
          </form>

          {message && <p className="applyform-message">{message}</p>}
        </div>
      </div>
    </section>
  );
};

export default ApplyForm;