// src/pages/MyApplications.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./MyApplications.css";

const MyApplications = () => {
  const { api } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await api.get("/applications/my-applications");
        const apps = res.data || [];
        setApplications(apps);
        setFilteredApps(apps);
      } catch (err) {
        setError("Failed to load applications.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [api]);

  // Filter applications
  useEffect(() => {
    let filtered = applications;

    if (activeFilter !== "all") {
      filtered = applications.filter((app) => app.status === activeFilter);
    }

    setFilteredApps(filtered);
  }, [applications, activeFilter]);

  const downloadResume = (url, filename) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Shortlisted": return "check-circle";
      case "Rejected": return "cancel";
      default: return "pending";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Shortlisted": return "success";
      case "Rejected": return "error";
      default: return "warning";
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-alert">
        <span className="alert-icon">Warning</span>
        {error}
      </div>
    );
  }

  return (
    <section className="myapps-section">
      <div className="myapps-container">
        <header className="myapps-header">
          <h1 className="myapps-title">My Applications</h1>
          <p className="myapps-subtitle">
            {filteredApps.length} of {applications.length} applications
          </p>
        </header>

        {/* Filter Buttons */}
        <div className="filter-bar">
          <button
            className={`filter-btn ${activeFilter === "all" ? "active" : ""}`}
            onClick={() => setActiveFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-btn ${activeFilter === "Applied" ? "active" : ""}`}
            onClick={() => setActiveFilter("Applied")}
          >
            Applied
          </button>
          <button
            className={`filter-btn ${activeFilter === "Shortlisted" ? "active" : ""}`}
            onClick={() => setActiveFilter("Shortlisted")}
          >
            Shortlisted
          </button>
          <button
            className={`filter-btn ${activeFilter === "Rejected" ? "active" : ""}`}
            onClick={() => setActiveFilter("Rejected")}
          >
            Rejected
          </button>
        </div>

        {/* Empty State */}
        {filteredApps.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">Briefcase</div>
            <h3>
              {activeFilter === "all"
                ? "You haven't applied to any jobs yet."
                : `No ${activeFilter.toLowerCase()} applications.`}
            </h3>
            <p>
              {activeFilter === "all"
                ? "Browse open positions and apply today!"
                : "Check back later for updates."}
            </p>
          </div>
        ) : (
          <div className="myapps-grid">
            {filteredApps.map((app, index) => (
              <div
                key={app._id || index}
                className="app-card"
                style={{ "--delay": `${index * 0.1}s` }}
              >
                <div className="card-content">
                  <div className="app-info">
                    <h3 className="job-title">{app.job.title}</h3>
                    <p className="job-meta">
                      {app.job.company} • {app.job.location}
                    </p>
                    <p className="applied-date">
                      Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                    </p>

                    {/* AI Suggestions */}
                    {(app.aiStrengths?.length > 0 || app.aiGaps?.length > 0) && (
                      <div className="ai-suggestions">
                        {app.aiStrengths?.length > 0 && (
                          <div className="strengths">
                            <span className="suggestion-icon">Lightbulb</span>
                            <span className="suggestion-label">Strengths:</span>
                            {app.aiStrengths.map((s, i) => (
                              <span key={i} className="chip success">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {app.aiGaps?.length > 0 && (
                          <div className="gaps">
                            <span className="suggestion-icon warning">Warning</span>
                            <span className="suggestion-label">Improve:</span>
                            {app.aiGaps.map((g, i) => (
                              <span key={i} className="chip error">
                                {g}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="app-actions">
                    <div className={`status-chip ${getStatusColor(app.status)}`}>
                      <span className={`status-icon ${getStatusIcon(app.status)}`}></span>
                      {app.status}
                    </div>

                    <button
                      className="download-btn"
                      onClick={() => downloadResume(app.resumeUrl, `${app.job.title}_resume.pdf`)}
                    >
                      <span className="btn-icon">Document</span>
                      Download Resume
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MyApplications;