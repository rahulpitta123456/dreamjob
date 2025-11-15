import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import "./AdminNavBar.css"; // External CSS

const AdminNavbar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <nav className="admin-navbar">
      {/* Logo Section */}
      <div className="navbar-logo">
        <img src="/logo.png" alt="Logo" className="logo-image" />
        <h2 className="logo-text">Admin Dashboard</h2>
      </div>

      {/* Navigation Links */}
      <div className="navbar-links">
        <Link to="/" className="nav-link">
          Home
        </Link>
        <Link to="admin/add-job" className="nav-link">
          Add Job
        </Link>
        <Link to="admin/view-jobs" className="nav-link">
          View Jobs
        </Link>
        <Link to="admin/analytics" className="nav-link">
          Analytics
        </Link>
        <Link to="/about" className="nav-link">
          About
        </Link>
        <Link to="/contact" className="nav-link">
          Contact Us
        </Link>

        {/* ✅ Logout Button */}
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
