
import express from "express";
import { getAdminAnalytics, getUserDashboard, searchJobs } from "../controllers/dashboardController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin routes
router.get("/admin/analytics", verifyToken, verifyAdmin, getAdminAnalytics);

// User routes
router.get("/user/dashboard", verifyToken, getUserDashboard);

// Job search
router.get("/jobs/search", searchJobs);

export default router;
