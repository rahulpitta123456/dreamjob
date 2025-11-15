// routes/applicationRoutes.js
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

// ---- MEMORY STORAGE (NO DISK) ----
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const ext = file.originalname.toLowerCase().slice(-5);
    if (allowed.includes(file.mimetype) && [".pdf", ".docx"].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF or DOCX allowed"));
    }
  },
});

// ---- ROUTES ----
router.post("/apply/:jobId", verifyToken, upload.single("resume"), applyForJob);
router.get("/my-applications", verifyToken, getUserApplications);
router.get("/admin/all", verifyToken, verifyAdmin, getAllApplications);
router.put("/admin/status/:id", verifyToken, verifyAdmin, updateApplicationStatus);

// ---- DOWNLOAD (signed URL) ----
router.get("/download/:id", verifyToken, async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate("user", "fullName")
      .populate("job", "title");

    if (!app?.publicId) return res.status(404).json({ message: "Resume not found" });

    const isOwner = app.user._id.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    const safeName = (app.user.fullName || "User").replace(/[^a-zA-Z0-9\s-]/g, "").trim().replace(/\s+/g, "_");
    const safeTitle = (app.job.title || "Job").replace(/[^a-zA-Z0-9\s-]/g, "").trim().slice(0, 30).replace(/\s+/g, "_");
    const filename = `${safeName}_Resume_${safeTitle}.pdf`;

    const url = generateDownloadUrl(app.publicId, filename);
    res.json({ downloadUrl: url, filename });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Failed to generate link" });
  }
});

export default router;