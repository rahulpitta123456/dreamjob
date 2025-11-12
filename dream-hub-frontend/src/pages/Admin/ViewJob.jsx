// src/pages/ViewJobs.jsx
import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const ViewJobs = () => {
  const { api, role, token } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  // ✅ Fetch all jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        setJobs(res.data.jobs);
      } catch (err) {
        console.error("Error fetching jobs:", err);
      }
    };
    fetchJobs();
  }, [api]);

  // 🗑️ Delete job (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await api.delete(`/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Job deleted successfully!");
      // ✅ Refresh job list after deletion
      setJobs((prevJobs) => prevJobs.filter((job) => job._id !== id));
    } catch (err) {
      console.error("Error deleting job:", err);
      alert("Failed to delete job");
    }
  };

  return (
    <div className="view-jobs-container">
      <h2>All Job Listings</h2>
      <div className="job-list">
        {jobs.length === 0 ? (
          <p>No jobs found.</p>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="job-card">
              <h3>{job.title}</h3>
              <p><strong>Company:</strong> {job.company}</p>
              <p><strong>Location:</strong> {job.location}</p>
              <p><strong>Type:</strong> {job.employmentType}</p>
              <p><strong>Posted:</strong> {new Date(job.createdAt).toLocaleDateString()}</p>

              {role === "admin" && (
                <div className="admin-actions">
                  <Link to={`/edit-job/${job._id}`} className="edit-btn">
                    Edit
                  </Link>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </button>
                  <button
                    className="view-app-btn"
                    onClick={() => navigate(`/admin/applications/${job._id}`)}
                  >
                    View Applications
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ViewJobs;
