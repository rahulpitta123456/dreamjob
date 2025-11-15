// routes/applicationRoutes.js
import express from "express";
import multer from "multer";
import path from "path";
import {
  applyForJob,
  getUserApplications,
  getAllApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";
import Application from "../models/Application.js";
import { generateDownloadUrl } from "../utils/cloudinary.js";

const router = express.Router();

// === MULTER CONFIG ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (![".pdf", ".docx"].includes(ext)) {
      return cb(new Error("Only PDF and DOCX allowed"));
    }
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `resume-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Invalid file type"));
  },
});

// === ROUTES ===
router.post("/apply/:jobId", verifyToken, upload.single("resume"), applyForJob);
router.get("/my-applications", verifyToken, getUserApplications);
router.get("/admin/all", verifyToken, verifyAdmin, getAllApplications);
router.put("/admin/status/:id", verifyToken, verifyAdmin, updateApplicationStatus);

// === RESUME DOWNLOAD (FREE PLAN) ===
router.get("/download/:id", verifyToken, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate("user", "fullName")
      .populate("job", "title");

    if (!app || !app.publicId) {
      return res.status(404).json({ message: "Resume not found" });
    }

    const isOwner = app.user._id.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }

    const safeName = (app.user.fullName || "User")
      .replace(/[^a-zA-Z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "_");
    const safeTitle = (app.job.title || "Job")
      .replace(/[^a-zA-Z0-9\s-]/g, "")
      .trim()
      .slice(0, 30)
      .replace(/\s+/g, "_");
    const filename = `${safeName}_Resume_${safeTitle}.pdf`;

    const downloadUrl = generateDownloadUrl(app.publicId, filename);

    res.json({ downloadUrl, filename });
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ message: "Failed to generate link" });
  }
});

export default router;