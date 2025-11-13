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

  // Attach token to every request
  api.interceptors.request.use((config) => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      config.headers.Authorization = `Bearer ${savedToken}`;
    }
    return config;
  });

  // Save auth data
  const saveAuthData = (newToken, userData) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("role", userData.role || "user");
    setToken(newToken);
    setUser(userData);
    setRole(userData.role || "user");
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setToken(null);
    setUser(null);
    setRole(null);
  };

  // Register
  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      return response.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  };

  // Login (user)
  const login = async (credentials) => {
    try {
      const response = await api.post("/auth/login", credentials);
      const { token, user } = response.data;
      saveAuthData(token, user);
      return response.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  };

  // Admin Login
  const adminLogin = async (credentials) => {
    try {
      const response = await api.post("/auth/admin/login", credentials); // ← FIXED: added "/"
      const { token, admin } = response.data;
      saveAuthData(token, admin);
      return response.data;
    } catch (err) {
      throw err.response?.data || err;
    }
  };

  // Auto-load user profile on mount if token exists
  useEffect(() => {
    if (token && !user) {
      api
        .get("/auth/me")
        .then((res) => {
          setUser(res.data);
          setRole(res.data.role);
          localStorage.setItem("user", JSON.stringify(res.data));
          localStorage.setItem("role", res.data.role);
        })
        .catch((err) => {
          console.error("Auto-login failed:", err);
          logout();
        });
    }
  }, [token, api]); // ← FIXED: added `api` to deps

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