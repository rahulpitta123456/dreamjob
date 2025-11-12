// src/pages/Applications.jsx
import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./Applications.css";

const Applications = () => {
  const { id } = useParams(); // jobId
  const { api, role } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await api.get("/applications/admin/all");
        const filtered = res.data.filter(
          (app) => app.job && app.job._id === id
        );
        setApplications(filtered);
      } catch (err) {
        console.error("Error fetching applications:", err);
      }
    };
    fetchApplications();
  }, [api, id]);

  if (role !== "admin") {
    return <p className="unauthorized">Access denied. Admins only.</p>;
  }

  return (
    <div className="applications-container">
      <h2>Applications for Job</h2>
      {applications.length === 0 ? (
        <p>No applications yet for this job.</p>
      ) : (
        <table className="applications-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Email</th>
              <th>Resume</th>
              <th>Skills</th>
              <th>AI Score</th>
              <th>Status</th>
              <th>Applied At</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id}>
                <td>{app.user?.fullName || "N/A"}</td>
                <td>{app.user?.email}</td>
                <td>
                  <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer">
                    View Resume
                  </a>
                </td>
                <td>{app.skills.join(", ")}</td>
                <td>{app.resumeScore ?? "N/A"}</td>
                <td>{app.status}</td>
                <td>{new Date(app.appliedAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Applications;
