// src/pages/Register.jsx
import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Register = () => {
  const { register } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    gender: "",
    dob: "",
    location: "",
    education: [
      { degree: "", university: "", passingYear: "", percentage: "" },
    ],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEduChange = (index, e) => {
    const { name, value } = e.target;
    const updatedEdu = [...formData.education];
    updatedEdu[index][name] = value;
    setFormData({ ...formData, education: updatedEdu });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        { degree: "", university: "", passingYear: "", percentage: "" },
      ],
    });
  };

  const removeEducation = (index) => {
    if (formData.education.length === 1) return;
    const updatedEdu = formData.education.filter((_, i) => i !== index);
    setFormData({ ...formData, education: updatedEdu });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await register(formData);
      alert(data.message || "Registration successful!");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "2rem auto",
        padding: "2rem",
        backgroundColor: "#ffffff",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <h2
        style={{
          fontSize: "1.75rem",
          fontWeight: "700",
          textAlign: "center",
          marginBottom: "1.5rem",
          color: "#1e40af",
        }}
      >
        Register
      </h2>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Basic Info */}
        <input
          name="fullName"
          type="text"
          placeholder="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <input
          name="phone"
          type="tel"
          placeholder="Phone"
          value={formData.phone}
          onChange={handleChange}
          required
          style={inputStyle}
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <input
            name="gender"
            type="text"
            placeholder="Gender (e.g., Male, Female, Other)"
            value={formData.gender}
            onChange={handleChange}
            style={inputStyle}
          />
          <input
            name="dob"
            type="date"
            value={formData.dob}
            onChange={handleChange}
            style={inputStyle}
          />
        </div>

        <input
          name="location"
          type="text"
          placeholder="Location (City, State)"
          value={formData.location}
          onChange={handleChange}
          style={inputStyle}
        />

        {/* Education Section */}
        <div style={{ marginTop: "1.5rem" }}>
          <h3
            style={{
              fontSize: "1.2rem",
              fontWeight: "600",
              color: "#1e40af",
              marginBottom: "0.75rem",
            }}
          >
            Education Details
          </h3>

          {formData.education.map((edu, i) => (
            <div
              key={i}
              style={{
                padding: "1rem",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                marginBottom: "1rem",
                position: "relative",
                backgroundColor: "#f9fafb",
              }}
            >
              <input
                name="degree"
                placeholder="Degree (e.g., B.Tech)"
                value={edu.degree}
                onChange={(e) => handleEduChange(i, e)}
                required
                style={inputStyle}
              />
              <input
                name="university"
                placeholder="University / College"
                value={edu.university}
                onChange={(e) => handleEduChange(i, e)}
                required
                style={inputStyle}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <input
                  name="passingYear"
                  type="number"
                  placeholder="Passing Year"
                  value={edu.passingYear}
                  onChange={(e) => handleEduChange(i, e)}
                  required
                  style={inputStyle}
                />
                <input
                  name="percentage"
                  type="number"
                  step="0.01"
                  placeholder="Percentage / CGPA"
                  value={edu.percentage}
                  onChange={(e) => handleEduChange(i, e)}
                  required
                  style={inputStyle}
                />
              </div>

              {formData.education.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEducation(i)}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    background: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    width: "28px",
                    height: "28px",
                    fontSize: "1.2rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addEducation}
            style={{
              backgroundColor: "#10b981",
              color: "white",
              padding: "0.5rem 1rem",
              borderRadius: "6px",
              border: "none",
              fontSize: "0.9rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              marginTop: "0.5rem",
            }}
          >
            Add Education
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          style={{
            marginTop: "1.5rem",
            backgroundColor: "#2563eb",
            color: "white",
            padding: "0.75rem",
            borderRadius: "8px",
            border: "none",
            fontSize: "1rem",
            fontWeight: "600",
            cursor: "pointer",
            transition: "background-color 0.2s",
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = "#1d4ed8")}
          onMouseOut={(e) => (e.target.style.backgroundColor = "#2563eb")}
        >
          Register
        </button>
      </form>
    </div>
  );
};

// Reusable input style
const inputStyle = {
  width: "100%",
  padding: "0.75rem",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "1rem",
  transition: "border-color 0.2s, box-shadow 0.2s",
  outline: "none",
};

export default Register;