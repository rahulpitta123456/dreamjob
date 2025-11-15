// src/components/dashboard/UserAnalyticsDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import StatsAndHeader from "../components/StatsAndHeader";
import RecentApplications from "../components/RecentApplications";
// import AIRecommendations from "../components/AIRecommendations";
import "./UserAnalyticsDashboard.css";
import ProfileJobRecommendations from "../components/ProfileJobRecommendations";



const UserAnalyticsDashboard = () => {
  const { api } = useContext(AuthContext);
  const [state, setState] = useState({
    applications: [],
    suggestedJobs: [],
    hasSkills: false,
    loading: true,
    error: null,
    debug: null,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/dashboard/user/dashboard");
        console.log("Backend response:", res.data);

        setState({
          applications: res.data.applications || [],
          suggestedJobs: res.data.suggestedJobs || [],
          hasSkills: res.data.hasSkills || false,
          loading: false,
          error: null,
          debug: res.data.debug || null,
        });
      } catch (err) {
        console.error("Fetch error:", err);
        setState({
          applications: [],
          suggestedJobs: [],
          hasSkills: false,
          loading: false,
          error: err.response?.data?.message || "Failed",
          debug: null,
        });
      }
    };
    fetchData();
  }, [api]);

  const { applications, suggestedJobs, hasSkills, loading, error, debug } = state;

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        <StatsAndHeader
          stats={{
            total: applications.length,
            shortlisted: applications.filter(a => a.status === "Shortlisted").length,
            interview: applications.filter(a => a.status === "Interview").length,
          }}
          avgScore={
            applications.filter(a => a.resumeScore != null).length > 0
              ? (
                  applications
                    .filter(a => a.resumeScore != null)
                    .reduce((s, a) => s + a.resumeScore, 0) /
                  applications.filter(a => a.resumeScore != null).length
                ).toFixed(1)
              : null
          }
          loading={loading}
          error={error}
        />

        {/* DEBUG PANEL */}
        {debug && (
          <div style={{ background: "#fff3cd", padding: "1rem", margin: "1rem 2rem", borderRadius: "8px", fontSize: "0.9rem" }}>
            <strong>AI Debug:</strong><br />
            Skills: {debug.allSkills?.join(", ") || "None"}<br />
            Applied: {debug.appliedTitles?.join(", ") || "None"}<br />
            <pre>{JSON.stringify(debug, null, 2)}</pre>
          </div>
        )}

        {!loading && !error && (
          <>
            <RecentApplications applications={applications} />
            {/* <AIRecommendations suggestions={suggestedJobs} hasSkills={hasSkills} /> */}
            {/* // Replace <AIRecommendations /> with: */}
<ProfileJobRecommendations suggestions={suggestedJobs} hasSkills={hasSkills} />
          </>
        )}
      </div>
    </div>
  );
};

export default UserAnalyticsDashboard;