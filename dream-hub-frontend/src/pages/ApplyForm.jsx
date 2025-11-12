import React, { useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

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

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, resume: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Please login first to apply for jobs.");
      return navigate("/login");
    }
    if (!formData.resume) {
      return alert("Please upload your resume!");
    }

    try {
      setLoading(true);
      const data = new FormData();
      data.append("resume", formData.resume);
      data.append("skills", formData.skills);
      data.append("coverLetter", formData.coverLetter);
      data.append("alternateEmail", formData.alternateEmail);
      data.append("alternatePhone", formData.alternatePhone);

      // ✅ Use api from AuthContext (already has baseURL)
      const res = await api.post(`/applications/apply/${jobId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Application submitted successfully!");
      navigate("/my-applications");
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Something went wrong while applying.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white shadow-md rounded-xl p-6 mt-10">
      <h2 className="text-2xl font-semibold mb-4 text-center text-blue-600">Apply for Job</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label>Skills (comma separated)</label>
          <input type="text" name="skills" value={formData.skills} onChange={handleChange} required />
        </div>
        <div>
          <label>Cover Letter</label>
          <textarea name="coverLetter" value={formData.coverLetter} onChange={handleChange} rows="4" />
        </div>
        <div>
          <label>Alternate Email</label>
          <input type="email" name="alternateEmail" value={formData.alternateEmail} onChange={handleChange} />
        </div>
        <div>
          <label>Alternate Phone</label>
          <input type="text" name="alternatePhone" value={formData.alternatePhone} onChange={handleChange} />
        </div>
        <div>
          <label>Upload Resume (PDF/DOC)</label>
          <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} required />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>
      </form>
      {message && <p className="text-center mt-4">{message}</p>}
    </div>
  );
};

export default ApplyForm;
