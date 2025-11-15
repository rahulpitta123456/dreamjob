// src/components/dashboard/StatsAndHeader.js
import React from "react";
import "../../src/pages/UserAnalyticsDashboard.css";

const StatsAndHeader = ({ stats, avgScore, loading, error }) => {
  return (
    <>
      <header className="dashboard-header">
        <h1>Your Job Hunt Dashboard</h1>
        <p>Track applications & get AI-powered job suggestions.</p>
      </header>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your dashboard...</p>
        </div>
      )}

      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && !error && (
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Applied</div>
          </div>
          <div className="stat-card green">
            <div className="stat-value">{stats.shortlisted}</div>
            <div className="stat-label">Shortlisted</div>
          </div>
          <div className="stat-card purple">
            <div className="stat-value">{stats.interview}</div>
            <div className="stat-label">Interview Calls</div>
          </div>
          <div className="stat-card orange">
            <div className="stat-value">{avgScore === null ? "—" : avgScore}</div>
            <div className="stat-label">Avg Resume Score</div>
            <small className="stat-suffix">/100</small>
          </div>
        </div>
      )}
    </>
  );
};

export default StatsAndHeader;