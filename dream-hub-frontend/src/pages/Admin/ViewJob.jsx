import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./ViewJob.css";

const ViewJobs = () => {
  const { api, role, token } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        setJobs(res.data.jobs || []);
      } catch (err) {
        console.error("Error fetching jobs:", err);
      }
    };
    fetchJobs();
  }, [api]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await api.delete(`/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Job deleted successfully!");
      setJobs((prev) => prev.filter((job) => job._id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete job");
    }
  };

  return (
    <div className="jobs-wrapper">
      <h2 className="jobs-heading">Available Job Listings</h2>

      <div className="jobs-grid">
        {jobs.length === 0 ? (
          <div className="no-data">No jobs found.</div>
        ) : (
          jobs.map((job) => (
            <div className="job-card" key={job._id}>
              <div className="job-header">
                <h3>{job.title}</h3>
                <span className="job-type">{job.employmentType}</span>
              </div>

              <div className="job-body">
                <p>
                  <strong>Company:</strong> {job.company}
                </p>
                <p>
                  <strong>Location:</strong> {job.location}
                </p>
                <p>
                  <strong>Posted:</strong>{" "}
                  {new Date(job.createdAt).toLocaleDateString()}
                </p>
              </div>

              {role === "admin" && (
                <div className="job-actions">
                  <Link to={`/edit-job/${job._id}`} className="btn edit-btn">
                    Edit
                  </Link>

                  <button
                    className="btn delete-btn"
                    onClick={() => handleDelete(job._id)}
                  >
                    Delete
                  </button>

                  <button
                    className="btn view-btn"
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
