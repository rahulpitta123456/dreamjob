// src/components/dashboard/ProfileJobRecommendations.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "../pages/UserAnalyticsDashboard.css";

const ProfileJobRecommendations = ({ suggestions = [], hasSkills }) => {
  const navigate = useNavigate();

  const handleApply = (jobId) => {
    if (jobId) navigate(`/apply/${jobId}`);
  };

  if (suggestions.length === 0) {
    return (
      <div className="section">
        <h2>Recommended for You</h2>
        <p className="no-data">
          {hasSkills
            ? "No matching jobs right now."
            : "Apply to jobs to see personalized recommendations!"}
        </p>
      </div>
    );
  }

  return (
    <div className="section">
      <h2>Recommended for You</h2>
      <p className="section-subtitle">
        Based on your profile and application history
      </p>

      <div className="suggestions-grid">
        {suggestions.map((job, i) => (
          <div
            key={i}
            className="suggestion-card"
            onClick={() => handleApply(job.jobId)}
          >
            <div className="card-header">
              <span className="match-badge">
                {job.matchScore}% Match
              </span>
            </div>

            <h4>{job.title}</h4>

            {job.matchedSkills && job.matchedSkills.length > 0 && (
              <div className="matched-skills">
                <small>Skills matched:</small>
                <div className="skills-tags">
                  {job.matchedSkills.slice(0, 3).map((skill, idx) => (
                    <span key={idx} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                  {job.matchedSkills.length > 3 && (
                    <span className="more-skills">
                      +{job.matchedSkills.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <button className="apply-btn">Apply Now</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfileJobRecommendations;