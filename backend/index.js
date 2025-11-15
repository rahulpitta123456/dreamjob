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

/* -------------------------------------------------
   1. Create uploads folder (once per cold start)
   ------------------------------------------------- */
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("uploads/ folder created");
}

/* -------------------------------------------------
   2. Global middleware
   ------------------------------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));
app.use(cookieParser());
app.use(morgan("dev"));

/* Serve uploaded files */
app.use("/uploads", express.static(uploadDir));

/* -------------------------------------------------
   3. Lazy MongoDB connection
   ------------------------------------------------- */
let dbConnected = false;
const connectDB = async () => {
  if (dbConnected) return;
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    dbConnected = true;
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    throw err;
  }
};

/* -------------------------------------------------
   4. Wrap every route with DB connection
   ------------------------------------------------- */
const withDB = (router) => (req, res, next) => {
  connectDB()
    .then(() => router(req, res, next))
    .catch((err) => {
      console.error("DB error:", err);
      res.status(500).json({ message: "Database unavailable" });
    });
};

app.use("/api/auth", withDB(authRoutes));
app.use("/api/pass", withDB(forgotRoutes));
app.use("/api/jobs", withDB(jobRoutes));
app.use("/api/applications", withDB(applicationRoutes));
app.use("/api/dashboard", withDB(dashboardRoutes));

/* -------------------------------------------------
   5. Health check (also tests DB)
   ------------------------------------------------- */
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({ status: "OK", db: "connected", time: new Date().toISOString() });
  } catch {
    res.status(500).json({ status: "ERROR", db: "failed" });
  }
});

app.get("/", (req, res) => res.send("API is running on Vercel!"));

/* -------------------------------------------------
   6. **EXPORT ONLY** – NO app.listen()
   ------------------------------------------------- */
export default app;