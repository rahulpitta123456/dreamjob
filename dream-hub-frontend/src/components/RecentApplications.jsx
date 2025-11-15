// src/components/dashboard/RecentApplications.js
import React from "react";
import "../../src/pages/UserAnalyticsDashboard.css";

const RecentApplications = ({ applications = [] }) => {
  // DEBUG – see exactly what the backend sent
//   console.log("RecentApplications → raw data:", applications);

  if (!Array.isArray(applications) || applications.length === 0) {
    return (
      <div className="section">
        <h2>Recent Applications</h2>
        <p className="no-data">No applications yet. Start applying!</p>
      </div>
    );
  }

  return (
    <div className="section">
      <h2>Recent Applications</h2>

      <div className="applications-list">
        {applications.slice(0, 5).map((app) => {
          // DEBUG – each item
        //   console.log("Rendering app:", app);

          const statusClass = app.status
            ?.toLowerCase()
            .replace(/\s+/g, "-") || "applied";

          return (
            <div key={app._id} className="application-item">
              <div className={`status-dot ${statusClass}`} />
              <div className="application-content">
                <h4>{app.job?.title || "Untitled Job"}</h4>
                <p>
                  {app.job?.company || "N/A"} • {app.job?.location || "Remote"}
                </p>

                <div className="application-meta">
                  <span className="date">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </span>

                  {/* {app.resumeScore != null && (
                    <span className="score-badge">
                      {app.resumeScore}/100
                    </span>
                  )} */}

                  <span className={`status-badge ${statusClass}`}>
                    {app.status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentApplications;