import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import './AddJob.css'
const AddJob = () => {
  const { api, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [jobData, setJobData] = useState({
    title: "",
    company: "",
    location: "",
    employmentType: "Full-time",
    salaryRange: "",
    experienceRequired: "",
    skills: "",
    description: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobData({ ...jobData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...jobData,
        skills: jobData.skills.split(",").map((s) => s.trim()),
      };

      await api.post("/jobs", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("✅ Job added successfully!");
      navigate("/admin/view-jobs");
    } catch (err) {
      alert(err.response?.data?.message || "Error adding job");
    }
  };

  return (
    <div className="addjob-container">
      <div className="addjob-card">
        <h2 className="addjob-title">Add New Job</h2>

        <form onSubmit={handleSubmit} className="addjob-form">
          <label>Job Title</label>
          <input type="text" name="title" value={jobData.title} onChange={handleChange} required />

          <label>Company</label>
          <input type="text" name="company" value={jobData.company} onChange={handleChange} required />

          <label>Location</label>
          <input type="text" name="location" value={jobData.location} onChange={handleChange} required />

          <label>Employment Type</label>
          <select name="employmentType" value={jobData.employmentType} onChange={handleChange}>
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Internship</option>
            <option>Contract</option>
          </select>

          <label>Salary Range</label>
          <input type="text" name="salaryRange" value={jobData.salaryRange} onChange={handleChange} />

          <label>Experience Required</label>
          <input type="text" name="experienceRequired" value={jobData.experienceRequired} onChange={handleChange} />

          <label>Skills (comma separated)</label>
          <input type="text" name="skills" value={jobData.skills} onChange={handleChange} />

          <label>Job Description</label>
          <textarea name="description" rows="4" value={jobData.description} onChange={handleChange} required />

          <button type="submit" className="addjob-submit-btn">Add Job</button>
        </form>
      </div>
    </div>
  );
};

export default AddJob;
