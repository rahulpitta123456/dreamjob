import express from "express";
import multer from "multer";
import {
  applyForJob,
  getUserApplications,
  getAllApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Apply for a job
router.post("/apply/:jobId", verifyToken, upload.single("resume"), applyForJob);

// Get user's applications
router.get("/my-applications", verifyToken, getUserApplications);

// Admin: get all applications
router.get("/admin/all", verifyToken, verifyAdmin, getAllApplications);

// Admin: update status of an application
router.put("/admin/status/:id", verifyToken, verifyAdmin, updateApplicationStatus);

export default router;
