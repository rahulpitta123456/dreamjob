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
   1. Global middleware
   ------------------------------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));
app.use(cookieParser());
app.use(morgan("dev"));

/* -------------------------------------------------
   2. Lazy MongoDB connection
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
   3. Wrap all routes with DB connection
   ------------------------------------------------- */
const withDB = (router) => async (req, res, next) => {
  try {
    await connectDB();
    router(req, res, next);
  } catch (err) {
    res.status(500).json({ message: "Database unavailable" });
  }
};

app.use("/api/auth", withDB(authRoutes));
app.use("/api/pass", withDB(forgotRoutes));
app.use("/api/jobs", withDB(jobRoutes));
app.use("/api/applications", withDB(applicationRoutes));
app.use("/api/dashboard", withDB(dashboardRoutes));

/* -------------------------------------------------
   4. Health check & root
   ------------------------------------------------- */
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({
      status: "OK",
      db: "connected",
      time: new Date().toISOString(),
      region: "IN",
    });
  } catch {
    res.status(500).json({ status: "ERROR", db: "failed" });
  }
});

app.get("/", (req, res) => {
  const now = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  res.send(`Job Portal API is LIVE on Vercel! (India Time: ${now}, Nov 15, 2025)`);
});

/* -------------------------------------------------
   5. Export for Vercel (no app.listen!)
   ------------------------------------------------- */
export default app;