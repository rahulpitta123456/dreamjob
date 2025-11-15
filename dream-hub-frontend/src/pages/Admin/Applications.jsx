import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./Applications.css";

const Applications = () => {
  const { id } = useParams();
  const { api, role } = useContext(AuthContext);
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (role !== "admin") return;

      try {
        const [jobRes, appRes] = await Promise.all([
          api.get(`/jobs/${id}`),
          api.get("/applications/admin/all"),
        ]);

        setJob(jobRes.data.job);

        const filtered = appRes.data.filter((app) => app.job?._id === id);
        const sorted = filtered.sort((a, b) => {
          const scoreA = a.resumeScore || 0;
          const scoreB = b.resumeScore || 0;
          if (scoreB !== scoreA) return scoreB - scoreA;
          return new Date(b.appliedAt) - new Date(a.appliedAt);
        });

        setApplications(sorted);
      } catch (err) {
        console.error("Error fetching applications:", err);
        alert("Failed to load applications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [api, id, role]);

  const downloadResume = (url, filename) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      await api.put(
        `/applications/admin/status/${appId}`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );

      setApplications(prev =>
        prev.map(app => (app._id === appId ? { ...app, status: newStatus } : app))
      );
    } catch (err) {
      alert("Failed to update status. Please try again.");
    }
  };

  // === GUARDS ===
  if (role !== "admin") {
    return <p className="unauthorized">Access denied. Admins only.</p>;
  }

  if (loading) {
    return <div className="loading">Loading applications...</div>;
  }

  return (
    <div className="applications-wrapper">
      <button className="back-btn" onClick={() => navigate(-1)}>
        Back to Jobs
      </button>

      <h2 className="page-title">
        Applications for <span>{job?.title || "Job"}</span>
      </h2>

      <p className="job-info">
        <strong>Company:</strong> {job?.company || "N/A"} |{" "}
        <strong>Location:</strong> {job?.location || "N/A"}
      </p>

      {applications.length === 0 ? (
        <p className="no-apps">No applications yet for this job.</p>
      ) : (
        <div className="cards-container">
          {applications.map(app => (
            <div key={app._id} className="app-card">
              <div className="card-header">
                <h3>{app.user?.fullName || "Unknown Applicant"}</h3>
                <span className="score-badge">{app.resumeScore ?? 0}</span>
              </div>

              <p className="email">
                <a href={`mailto:${app.user?.email}`}>{app.user?.email || "N/A"}</a>
              </p>

              <p className="skills">
                <strong>Skills:</strong>{" "}
                {app.skills?.length > 0 ? app.skills.join(", ") : "None listed"}
              </p>

              <div className="recommend-box">
                <strong>AI Recommendation:</strong>
                <p>{app.aiRecommendation || "No recommendation available."}</p>
              </div>

              <div className="status-box">
                <label>Status:</label>
                <select
                  value={app.status}
                  onChange={e => updateStatus(app._id, e.target.value)}
                >
                  <option value="Applied">Applied</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <button
                className="resume-btn"
                onClick={() =>
                  downloadResume(
                    app.resumeUrl,
                    `${app.user?.fullName?.replace(/\s+/g, "_") || "resume"}.docx`
                  )
                }
              >
                Download Resume
              </button>

              <p className="date">
                Applied on: {new Date(app.appliedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applications;