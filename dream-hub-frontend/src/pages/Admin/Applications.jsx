// src/pages/admin/Applications.jsx
import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./Applications.css";

const Applications = () => {
  const { id } = useParams(); // jobId
  const { api, role } = useContext(AuthContext);
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch job details
        const jobRes = await api.get(`/jobs/${id}`);
        setJob(jobRes.data.job);

        // Fetch all applications
        const appRes = await api.get("/applications/admin/all");
        const filtered = appRes.data.filter((app) => app.job?._id === id);

        // SORT: Highest AI score first, then oldest appliedAt
        const sorted = filtered.sort((a, b) => {
          const scoreA = a.resumeScore || 0;
          const scoreB = b.resumeScore || 0;

          if (scoreB !== scoreA) {
            return scoreB - scoreA; // Descending score
          }
          return new Date(a.appliedAt) - new Date(b.appliedAt); // Oldest first
        });

        setApplications(sorted);
      } catch (err) {
        console.error("Error fetching applications:", err);
        alert("Failed to load applications");
      } finally {
        setLoading(false);
      }
    };

    if (role === "admin") {
      fetchData();
    }
  }, [api, id, role]);

  // Download Resume
  const downloadResume = (url, filename) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Update Status
  const updateStatus = async (appId, newStatus) => {
    try {
      await api.put(
        `/applications/admin/status/${appId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );

      setApplications((prev) =>
        prev.map((app) =>
          app._id === appId ? { ...app, status: newStatus } : app
        )
      );
    } catch (err) {
      alert("Failed to update status");
    }
  };

  if (role !== "admin") {
    return <p className="unauthorized">Access denied. Admins only.</p>;
  }

  if (loading) return <div className="loading">Loading applications...</div>;

  return (
    <div className="applications-container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        Back to Jobs
      </button>

      <h2>Applications for: {job?.title}</h2>
      <p className="job-info">
        <strong>Company:</strong> {job?.company} | <strong>Location:</strong> {job?.location}
      </p>

      {applications.length === 0 ? (
        <p className="no-apps">No applications yet for this job.</p>
      ) : (
        <table className="applications-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Email</th>
              <th>Resume</th>
              <th>Skills</th>
              <th>AI Score</th>
              <th>AI Recommendation</th>
              <th>Status</th>
              <th>Applied At</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id} className="application-row">
                <td className="candidate-name">{app.user?.fullName || "N/A"}</td>
                <td>
                  <a href={`mailto:${app.user?.email}`}>{app.user?.email}</a>
                </td>
                <td>
                  <button
                    className="download-btn"
                    onClick={() =>
                      downloadResume(app.resumeUrl, `${app.user?.fullName || "resume"}.docx`)
                    }
                  >
                    Download Resume
                  </button>
                </td>
                <td className="skills-cell">
                  {app.skills?.length > 0 ? app.skills.join(", ") : "N/A"}
                </td>
                <td className="score-cell">
                  <strong>{app.resumeScore ?? 0}</strong>
                </td>
                <td className="recommendation-cell">
                  {app.aiRecommendation || "N/A"}
                </td>
                <td>
                  <select
                    value={app.status}
                    onChange={(e) => updateStatus(app._id, e.target.value)}
                    className="status-select"
                  >
                    <option value="Applied">Applied</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </td>
                <td>{new Date(app.appliedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Applications;