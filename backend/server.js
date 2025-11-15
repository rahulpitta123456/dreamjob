// server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import forgotRoutes from "./routes/forgotPasswordRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// === 1. Create uploads folder (runs once per cold start) ===
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("uploads/ folder created");
}

// === 2. Middleware ===
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));
app.use(cookieParser());
app.use(morgan("dev"));

// Serve uploads
app.use("/uploads", express.static(uploadDir));

// === 3. Lazy MongoDB Connection ===
let isConnected = false;
const connectDB = async () => {
  if (isConnected) return;
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true;
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    throw err;
  }
};

// === 4. Routes with DB connect on-demand ===
const withDB = (handler) => async (req, res) => {
  try {
    await connectDB();
    return handler(req, res);
  } catch (err) {
    console.error("DB Error:", err);
    return res.status(500).json({ message: "Database connection failed" });
  }
};

app.use("/api/auth", (req, res, next) => withDB(() => authRoutes(req, res, next))(req, res, next));
app.use("/api/pass", (req, res, next) => withDB(() => forgotRoutes(req, res, next))(req, res, next));
app.use("/api/jobs", (req, res, next) => withDB(() => jobRoutes(req, res, next))(req, res, next));
app.use("/api/applications", (req, res, next) => withDB(() => applicationRoutes(req, res, next))(req, res, next));
app.use("/api/dashboard", (req, res, next) => withDB(() => dashboardRoutes(req, res, next))(req, res, next));

// === 5. Health & Root ===
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({ status: "OK", db: "connected", time: new Date().toISOString() });
  } catch {
    res.status(500).json({ status: "ERROR", db: "failed" });
  }
});

app.get("/", (req, res) => {
  res.send("API is running on Vercel!");
});

// === 6. EXPORT ONLY — NO app.listen() ===
export default app;