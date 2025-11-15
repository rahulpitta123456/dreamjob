// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

const API_URL = "https://dreamjob-sigma.vercel.app/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  const [role, setRole] = useState(localStorage.getItem("role") || null);

  const api = axios.create({ baseURL: API_URL });

  // Attach token
  api.interceptors.request.use((config) => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) config.headers.Authorization = `Bearer ${savedToken}`;
    return config;
  });

  const saveAuthData = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("role", userData.role || "user");

    setToken(token);
    setUser(userData);
    setRole(userData.role || "user");
  };

  // Register
  const register = async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  };

  // Login (user)
  const login = async (credentials) => {
    const res = await api.post("/auth/login", credentials);

    if (!res.data.token || !res.data.user) {
      throw new Error("Invalid response from server");
    }

    saveAuthData(res.data.token, res.data.user);
    return res.data;
  };

  // Admin Login
  const adminLogin = async (credentials) => {
    const res = await api.post("/auth/admin/login", credentials);

    if (!res.data.token || !res.data.admin) {
      throw new Error("Invalid admin response");
    }

    saveAuthData(res.data.token, res.data.admin);
    return res.data;
  };

  // Auto-login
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
        .catch(() => logout());
    }
  }, [token]);

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        api,
        user,
        role,
        token,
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
