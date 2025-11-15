// src/pages/MyApplications.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./MyApplications.css";

const MyApplications = () => {
  const { api } = useContext(AuthContext);
  const [apps, setApps] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [filter, setFilter] = useState("all");

  // All possible status values (must match model)
  const ALL_STATUSES = ["Applied", "Reviewed", "Shortlisted", "Accepted", "Rejected"];

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await api.get("/applications/my-applications");
        setApps(res.data);
        setFiltered(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load applications.");
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [api]);

  // Re-apply filter whenever apps or filter change
  useEffect(() => {
    if (filter === "all") {
      setFiltered(apps);
    } else {
      setFiltered(
        apps.filter((a) => a.status.toLowerCase() === filter.toLowerCase())
      );
    }
  }, [apps, filter]);

  const downloadResume = async (id) => {
    if (downloading) return;
    setDownloading(id);

    try {
      const res = await api.get(`/applications/download/${id}`);
      const { downloadUrl, filename } = res.data;

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download resume. Link may have expired.");
    } finally {
      setDownloading(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    const map = {
      Applied: "status-applied",
      Reviewed: "status-reviewed",
      Shortlisted: "status-shortlisted",
      Accepted: "status-accepted",
      Rejected: "status-rejected",
    };
    return map[status] || "";
  };

  // --- LOADING STATE ---
  if (loading) {
    return (
      <div className="myapps">
        <h1>My Applications</h1>

        {/* Filters always visible */}
        <div className="filters">
          {["all", ...ALL_STATUSES].map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>

        <div className="grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card skeleton">
              <div className="skeleton-line"></div>
              <div className="skeleton-line short"></div>
              <div className="skeleton-line"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- EMPTY STATE (but filters still shown) ---
  if (filtered.length === 0) {
    return (
      <div className="myapps">
        <h1>My Applications (0)</h1>

        {/* Filters always visible */}
        <div className="filters">
          {["all", ...ALL_STATUSES].map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>

        <p className="empty">
          {filter === "all"
            ? "No applications yet."
            : `No ${filter} applications.`}
        </p>
      </div>
    );
  }

  // --- MAIN VIEW ---
  return (
    <div className="myapps">
      <h1>My Applications ({filtered.length})</h1>

      {/* Filters always visible */}
      <div className="filters">
        {["all", ...ALL_STATUSES].map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>

      <div className="grid">
        {filtered.map((app) => (
          <div key={app.id} className="card">
            <div className="card-header">
              <h3>{app.job.title}</h3>
              <span className={`status-badge ${getStatusBadgeClass(app.status)}`}>
                {app.status}
              </span>
            </div>

            <p className="company">
              {app.job.company} • {app.job.location || "Remote"}
            </p>
            <p className="date">
              Applied: {new Date(app.appliedAt).toLocaleDateString()}
            </p>

            <button
              onClick={() => downloadResume(app.id)}
              disabled={downloading === app.id}
              className="download-btn"
            >
              {downloading === app.id ? "Downloading..." : "Download Resume"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyApplications;