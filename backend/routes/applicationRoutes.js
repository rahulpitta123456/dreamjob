// backend/routes/applicationRoutes.js
import express from "express";
import multer from "multer";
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

// ==================== MULTER CONFIG ====================
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max

  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
    ];

    const allowedExts = [".pdf", ".docx"];

    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf("."));

    if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      const err = new Error(
        "Invalid file type. Only PDF and DOCX files are allowed.\n" +
        "Tip: Save .doc files as PDF or DOCX (File → Save As)."
      );
      err.status = 400;
      cb(err, false);
    }
  },
});

// ==================== ROUTES ====================

// Apply to job
router.post(
  "/apply/:jobId",
  verifyToken,
  upload.single("resume"),
  applyForJob
);

// Get user's own applications
router.get("/my-applications", verifyToken, getUserApplications);

// Admin: Get all applications
router.get("/admin/all", verifyToken, verifyAdmin, getAllApplications);

// Admin: Update status
router.put(
  "/admin/status/:id",
  verifyToken,
  verifyAdmin,
  updateApplicationStatus
);

// ==================== DOWNLOAD RESUME (Signed URL) ====================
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

    // Sanitize filename
    const safeName = (app.user.fullName || "Candidate")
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

    return res.json({
      message: "Download link generated",
      downloadUrl,
      filename,
      expiresIn: "15 minutes",
    });
  } catch (err) {
    console.error("Download route error:", err.message);
    return res.status(500).json({ message: "Failed to generate download link" });
  }
});

export default router;