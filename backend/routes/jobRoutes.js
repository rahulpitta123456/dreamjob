import express from "express";
import {
  getRecentJobs,
  getJobById,
  getAllJobs,
  createJob,
  updateJob,
  deleteJob
} from "../controllers/jobController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// SPECIFIC ROUTES FIRST
router.get("/recent", getRecentJobs);     // ← MUST BE BEFORE :id
router.get("/", getAllJobs);

// DYNAMIC ROUTE LAST
router.get("/:id", getJobById);

// Admin routes
router.post("/", verifyToken, verifyAdmin, createJob);
router.put("/:id", verifyToken, verifyAdmin, updateJob);
router.delete("/:id", verifyToken, verifyAdmin, deleteJob);

export default router;