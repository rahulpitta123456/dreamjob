
import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";

const ResetPassword = () => {
  const { api } = useContext(AuthContext);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email");

  const [newPass, setNewPass] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("pass/reset-password", { email, newPassword: newPass });
      alert("Password reset successful");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div style={styles.container}>
      <h2>Reset Password</h2>

      <form onSubmit={handleSubmit} style={styles.form}>
        <label>New Password</label>
        <input
          type="password"
          required
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          style={styles.input}
        />

        <button style={styles.btn}>Reset</button>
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
    background: "#17a2b8",
    color: "#fff",
    padding: "10px",
    borderRadius: "5px",
    border: "none",
  },
};

export default ResetPassword;
