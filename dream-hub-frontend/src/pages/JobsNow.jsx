// src/pages/JobsNow.jsx
import React, { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./JobsNow.css";

const JobsNow = () => {
  const { api, token } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [expFilter, setExpFilter] = useState("all");
  const navigate = useNavigate();

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        setJobs(res.data.jobs || []);
      } catch (err) {
        console.error("Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [api]);

  // Smart date formatter
  const formatPostedDate = (dateString) => {
    const postedDate = new Date(dateString);
    const today = new Date();
    const diffInMs = today - postedDate;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays <= 7) return `${diffInDays} days ago`;

    return postedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Filter Logic
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase());

      const postedDate = new Date(job.createdAt);
      const today = new Date();
      const diffInDays = Math.floor((today - postedDate) / (1000 * 60 * 60 * 24));

      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "today" && diffInDays === 0) ||
        (dateFilter === "3days" && diffInDays <= 3) ||
        (dateFilter === "7days" && diffInDays <= 7);

      const matchesExp =
        expFilter === "all" ||
        (expFilter === "fresher" &&
          (!job.experienceRequired || job.experienceRequired.toLowerCase().includes("fresher") || job.experienceRequired === "0")) ||
        (expFilter === "experienced" &&
          job.experienceRequired &&
          !job.experienceRequired.toLowerCase().includes("fresher") &&
          job.experienceRequired !== "0");

      return matchesSearch && matchesDate && matchesExp;
    });
  }, [jobs, searchTerm, dateFilter, expFilter]);

  return (
    <section className="jobsnow-section">
      <div className="jobsnow-container">
        {/* Header */}
        <header className="jobsnow-header">
          <h1 className="jobsnow-title">Available Job Opportunities</h1>
          <p className="jobsnow-subtitle">
            {loading
              ? "Loading jobs..."
              : filteredJobs.length > 0
              ? `Showing ${filteredJobs.length} of ${jobs.length} jobs`
              : "No jobs match your filters."}
          </p>
        </header>

        {/* Filters */}
        <div className="filters-bar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">Search</span>
          </div>

          <div className="filter-group">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="3days">Last 3 Days</option>
              <option value="7days">Last 7 Days</option>
            </select>

            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Experience</option>
              <option value="fresher">Fresher</option>
              <option value="experienced">Experienced</option>
            </select>
          </div>
        </div>

        {/* Loading / Empty / Jobs */}
        {loading ? (
          <div className="jobsnow-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="job-card skeleton-card">
                <div className="skeleton-line title"></div>
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
                <div className="skeleton-line short"></div>
                <div className="skeleton-line button"></div>
              </div>
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">Magnifying Glass</div>
            <h3>No jobs found</h3>
            <p>Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div className="jobsnow-grid">
            {filteredJobs.map((job, index) => (
              <div
                key={job._id}
                className="job-card"
                style={{ "--delay": `${index * 0.1}s` }}
              >
                <div className="job-header">
                  <h3 className="job-title">{job.title}</h3>
                  <span className="job-type">{job.employmentType}</span>
                </div>

                <div className="job-details">
                  <p>
                    <strong>Company:</strong> {job.company}
                  </p>
                  <p>
                    <strong>Location:</strong> {job.location}
                  </p>
                  <p>
                    <strong>Experience:</strong> {job.experienceRequired || "Any"}
                  </p>
                  <p>
                    <strong>Posted:</strong> {formatPostedDate(job.createdAt)}
                  </p>
                </div>

                <div className="job-actions">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default JobsNow;