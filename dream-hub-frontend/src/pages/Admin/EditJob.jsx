import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./EditJob.css";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { api, role } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    employmentType: "Full-time",
    salaryRange: "",
    experienceRequired: "",
    skills: "",
    description: "",
  });

  // ✅ Fetch job details on load
  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        const job = res.data.job;
        setFormData({
          title: job.title,
          company: job.company,
          location: job.location,
          employmentType: job.employmentType,
          salaryRange: job.salaryRange || "",
          experienceRequired: job.experienceRequired || "",
          skills: job.skills.join(", "),
          description: job.description,
        });
      } catch (err) {
        console.error("Error fetching job:", err);
      }
    };

    fetchJob();
  }, [id, api]);

  // ✅ Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Submit update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (role !== "admin") {
      alert("Only admin can edit jobs!");
      return;
    }

    try {
      await api.put(`/jobs/${id}`, {
        ...formData,
        skills: formData.skills.split(",").map((s) => s.trim()),
      });
      alert("Job updated successfully!");
      navigate("/admin/view-jobs");
    } catch (err) {
      console.error("Error updating job:", err);
      alert("Failed to update job. Please try again.");
    }
  };

  return (
    <div className="edit-job-container">
      <h2>Edit Job</h2>
      <form onSubmit={handleSubmit} className="edit-job-form">
        <label>Job Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <label>Company</label>
        <input
          type="text"
          name="company"
          value={formData.company}
          onChange={handleChange}
          required
        />

        <label>Location</label>
        <input
          type="text"
          name="location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label>Employment Type</label>
        <select
          name="employmentType"
          value={formData.employmentType}
          onChange={handleChange}
        >
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>

        <label>Salary Range</label>
        <input
          type="text"
          name="salaryRange"
          value={formData.salaryRange}
          onChange={handleChange}
        />

        <label>Experience Required</label>
        <input
          type="text"
          name="experienceRequired"
          value={formData.experienceRequired}
          onChange={handleChange}
        />

        <label>Skills (comma separated)</label>
        <input
          type="text"
          name="skills"
          value={formData.skills}
          onChange={handleChange}
        />

        <label>Description</label>
        <textarea
          name="description"
          rows="5"
          value={formData.description}
          onChange={handleChange}
          required
        ></textarea>

        <button type="submit" className="update-btn">
          Update Job
        </button>
      </form>
    </div>
  );
};

export default EditJob;
