import express from "express";
import { createJob, updateJob, deleteJob, getAllJobs, getJobById } from "../controllers/jobController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllJobs);
router.get("/:id", getJobById);

// Admin-only routes
router.post("/", verifyToken, verifyAdmin, createJob);
router.put("/:id", verifyToken, verifyAdmin, updateJob);
router.delete("/:id", verifyToken, verifyAdmin, deleteJob);

export default router;
