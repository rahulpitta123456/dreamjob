// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  const [role, setRole] = useState(localStorage.getItem("role") || null);

  const api = axios.create({ baseURL: API_URL });

  // Attach token automatically
  api.interceptors.request.use((config) => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) config.headers.Authorization = `Bearer ${savedToken}`;
    return config;
  });

  // ✅ Save token and user role
  const saveAuthData = (newToken, userData) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("role", userData.role); // ← save role (admin/user)
    setToken(newToken);
    setUser(userData);
    setRole(userData.role);
  };

  // ✅ Remove token and user data
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    setRole(null);
  };

  // ✅ Register user
  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      return response.data;
    } catch (err) {
      console.error("Registration failed:", err);
      throw err;
    }
  };

  // ✅ Login user
  const login = async (credentials) => {
    try {
      const response = await api.post("/auth/login", credentials);
      const { token, user } = response.data; // your backend should return user + token
      saveAuthData(token, user);
      return response.data;
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  // ✅ Auto-load user if token exists
  useEffect(() => {
    if (token && !user) {
      api
        .get("/auth/me")
        .then((res) => {
          setUser(res.data);
          setRole(res.data.role);
        })
        .catch(() => logout());
    }
  }, [token]);
  // ✅ Admin login
const adminLogin = async (credentials) => {
  try {
    const response = await api.post("auth/admin/login", credentials);
    const { token, admin } = response.data;

    // store with admin data
    saveAuthData(token, admin);

    return response.data;
  } catch (err) {
    console.error("Admin login failed:", err);
    throw err;
  }
};


  return (
    <AuthContext.Provider
      value={{
        api,
        token,
        user,
        role,
        login,
        register,
         adminLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
