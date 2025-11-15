import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";

const VerifyOtp = () => {
  const { api } = useContext(AuthContext);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email");

  const [otp, setOtp] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("pass/verify-otp", { email, otp });
      alert("OTP verified");
      navigate("/reset-password?email=" + email);
    } catch (err) {
      alert(err.response?.data?.message || "Invalid or expired OTP");
    }
  };

  return (
    <div style={styles.container}>
      <h2>Verify OTP</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label>Enter OTP</label>
        <input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          style={styles.input}
          required
        />
        <button style={styles.btn}>Verify</button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "400px",
    margin: "60px auto",
    padding: "20px",
    background: "#fff",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  form: { display: "flex", flexDirection: "column", gap: "15px" },
  input: { padding: "10px", borderRadius: "5px", border: "1px solid #ccc" },
  btn: {
    background: "#28a745",
    color: "#fff",
    padding: "10px",
    borderRadius: "5px",
    border: "none",
  },
};

export default VerifyOtp;
