// routes/applicationRoutes.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import {
  applyForJob,
  getUserApplications,      // NOW EXPORTED
  getAllApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Multer Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error("Only PDF/DOCX"), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// ROUTES
router.post("/apply/:jobId", verifyToken, upload.single("resume"), applyForJob);
router.get("/my-applications", verifyToken, getUserApplications);
router.get("/admin/all", verifyToken, verifyAdmin, getAllApplications);
router.put("/admin/status/:id", verifyToken, verifyAdmin, updateApplicationStatus);

export default router;