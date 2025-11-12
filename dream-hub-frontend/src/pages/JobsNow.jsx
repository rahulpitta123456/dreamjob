// src/pages/JobsNow.jsx
import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./JobsNow.css";

const JobsNow = () => {
  const { api, token } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  // Fetch all jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        setJobs(res.data.jobs); // assuming backend returns { jobs: [...] }
      } catch (err) {
        console.error("Error fetching jobs:", err);
      }
    };
    fetchJobs();
  }, [api]);

  return (
    <div className="jobsnow-container">
      <h2 className="jobsnow-title">Available Job Opportunities</h2>
      <div className="jobsnow-list">
        {jobs.length === 0 ? (
          <p>No jobs available at the moment.</p>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="job-card">
              <h3>{job.title}</h3>
              <p><strong>Company:</strong> {job.company}</p>
              <p><strong>Location:</strong> {job.location}</p>
              <p><strong>Type:</strong> {job.employmentType}</p>
              <p><strong>Experience:</strong> {job.experienceRequired || "Not specified"}</p>
              <p><strong>Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>

              {token ? (
                <button
                  className="apply-btn"
                  onClick={() => navigate(`/apply/${job._id}`)}
                >
                  Apply Now
                </button>
              ) : (
                <button
                  className="login-btn"
                  onClick={() => navigate("/login")}
                >
                  Login to Apply
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default JobsNow;
    