// backend/index.js
import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import { connectDB } from "./utils/db.js";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import forgotRoutes from "./routes/forgotPasswordRoutes.js";

dotenv.config();

const app = express();

/* -------------------------------------------------
   1. CORS – ALLOW *ALL* ORIGINS
   ------------------------------------------------- */
app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// Manual pre-flight (safe for Vercel)
app.use((req, res, next) => {
  if (req.method === "OPTIONS") return res.status(200).end();
  next();
});

/* -------------------------------------------------
   2. Global middleware
   ------------------------------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

/* -------------------------------------------------
   3. OPTIONAL: warm-up DB at server start
       (makes the first real request instant)
   ------------------------------------------------- */
connectDB().catch(() => {});   // fire-and-forget; errors are logged inside db.js

/* -------------------------------------------------
   4. DB-wrapped router helper
       – skips DB on OPTIONS
       – guarantees connectDB() before any route runs
   ------------------------------------------------- */
const withDB = (router) => async (req, res, next) => {
  if (req.method === "OPTIONS") return next();   // let CORS handle pre-flight

  try {
    await connectDB();          // lazy, idempotent
    router(req, res, next);
  } catch (err) {
    console.error("DB error:", err.message);
    res
      .status(500)
      .json({ message: "Database unavailable. Try again later." });
  }
};

/* -------------------------------------------------
   5. Routes
   ------------------------------------------------- */
app.use("/api/auth", withDB(authRoutes));
app.use("/api/pass", withDB(forgotRoutes));
app.use("/api/jobs", withDB(jobRoutes));
app.use("/api/applications", withDB(applicationRoutes));
app.use("/api/dashboard", withDB(dashboardRoutes));

/* -------------------------------------------------
   6. Health check
   ------------------------------------------------- */
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({
      status: "OK",
      db: "connected",
      time: new Date().toISOString(),
      region: "IN",
      uptime: process.uptime().toFixed(2) + "s",
    });
  } catch {
    res.status(500).json({ status: "ERROR", db: "failed" });
  }
});

/* -------------------------------------------------
   7. Root route
   ------------------------------------------------- */
app.get("/", (req, res) => {
  const now = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  res.send(
    `<pre style="font-family: monospace; padding:20px;background:#f4f4f4;border-radius:8px;">
Job Portal API is LIVE on Vercel!
India Time: ${now} | Nov 15, 2025
CORS: <strong>ALL ORIGINS ALLOWED</strong>
PDF/DOCX Resume Parsing: <strong>CDN-POWERED</strong>
AI Scoring: <strong>Gemini-Powered</strong>
</pre>`
  );
});

/* -------------------------------------------------
   8. Global error handler
   ------------------------------------------------- */
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({
    message: err.message || "Server Error",
  });
});

/* -------------------------------------------------
   9. Export for Vercel
   ------------------------------------------------- */
export default app;