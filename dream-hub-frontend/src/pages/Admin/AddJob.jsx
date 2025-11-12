import React, { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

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
      navigate("/view-jobs");
    } catch (err) {
      alert(err.response?.data?.message || "Error adding job");
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "30px auto" }}>
      <h2>Add New Job</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Job Title"
          value={jobData.title}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="company"
          placeholder="Company"
          value={jobData.company}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="location"
          placeholder="Location"
          value={jobData.location}
          onChange={handleChange}
          required
        />
        <select
          name="employmentType"
          value={jobData.employmentType}
          onChange={handleChange}
          required
        >
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Internship</option>
          <option>Contract</option>
        </select>
        <input
          type="text"
          name="salaryRange"
          placeholder="Salary Range"
          value={jobData.salaryRange}
          onChange={handleChange}
        />
        <input
          type="text"
          name="experienceRequired"
          placeholder="Experience Required"
          value={jobData.experienceRequired}
          onChange={handleChange}
        />
        <input
          type="text"
          name="skills"
          placeholder="Skills (comma separated)"
          value={jobData.skills}
          onChange={handleChange}
        />
        <textarea
          name="description"
          placeholder="Job Description"
          value={jobData.description}
          onChange={handleChange}
          required
        />
        <button type="submit">Add Job</button>
      </form>
    </div>
  );
};

export default AddJob;
