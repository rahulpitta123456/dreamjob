import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./NavBar.css";

const NavBar = () => {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext); // ✅ from context

  return (
    <nav className="navbar">
      {/* Logo Section */}
      <div className="navbar-logo" onClick={() => navigate("/")}>
        <img src="/logo.png" alt="Company Logo" className="navbar-logo-img" />
        <h2 className="navbar-logo-text">DreamHub</h2>
      </div>

      {/* Navigation Links */}
      <div className="navbar-links">
        <span onClick={() => navigate("/")}>Home</span>
        <span onClick={() => navigate("/jobs")}>View Jobs</span>
        <span onClick={() => navigate("/clients")}>Company Clients</span>
        <span onClick={() => navigate("/allservices")}>Our Services</span>
        <span onClick={() => navigate("/about")}>About Us</span>
        <span onClick={() => navigate("/contact")}>Contact Us</span>
        <span onClick={()=>navigate("/user-analytics")}>user analytics</span>

        {token ? (
          <>
            <span onClick={() => navigate("/my-applications")}>
              My Applications
            </span>
            <span
              className="logout-btn"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </span>
          </>
        ) : (
          <span onClick={() => navigate("/login")}>Login</span>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
