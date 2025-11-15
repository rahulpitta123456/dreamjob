// backend/index.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import forgotRoutes from "./routes/forgotPasswordRoutes.js";

dotenv.config();

const app = express();

/* -------------------------------------------------
   1. CORS – ALLOW ALL ORIGINS (including credentials)
   ------------------------------------------------- */
app.use(
  cors({
    origin: true,           // Reflects request origin → allows ANY domain
    credentials: true,      // Required for cookies, Authorization headers
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

// REMOVED: app.options("*", cors()); → THIS CAUSES PathError CRASH
// app.use(cors()) already handles preflight for ALL routes

/* -------------------------------------------------
   2. Global middleware
   ------------------------------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

/* -------------------------------------------------
   3. Lazy MongoDB connection
   ------------------------------------------------- */
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    isConnected = true;
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    throw err;
  }
};

/* -------------------------------------------------
   4. Wrap all routes with DB connection
   ------------------------------------------------- */
const withDB = (router) => async (req, res, next) => {
  try {
    await connectDB();
    router(req, res, next);
  } catch (err) {
    console.error("DB error:", err.message);
    res.status(500).json({ message: "Database unavailable. Try again later." });
  }
};

app.use("/api/auth", withDB(authRoutes));
app.use("/api/pass", withDB(forgotRoutes));
app.use("/api/jobs", withDB(jobRoutes));
app.use("/api/applications", withDB(applicationRoutes));
app.use("/api/dashboard", withDB(dashboardRoutes));

/* -------------------------------------------------
   5. Health check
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
   6. Root route
   ------------------------------------------------- */
app.get("/", (req, res) => {
  const now = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  res.send(
    `<pre style="font-family: monospace; padding: 20px; background:#f4f4f4; border-radius: 8px;">
Job Portal API is LIVE on Vercel!
India Time: ${now} | Nov 15, 2025
CORS: <strong>ALL ORIGINS ALLOWED</strong>
PDF/DOCX Resume Parsing: <strong>WORKING</strong>
AI Scoring: <strong>Gemini-Powered</strong>
</pre>`
  );
});

/* -------------------------------------------------
   7. Global error handler
   ------------------------------------------------- */
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({
    message: err.message || "Server Error",
  });
});

/* -------------------------------------------------
   8. 404 handler
   ------------------------------------------------- */
// app.use("*", (req, res) => {
//   res.status(404).json({ message: "Route not found" });
// });

/* -------------------------------------------------
   9. Export for Vercel
   ------------------------------------------------- */
export default app;