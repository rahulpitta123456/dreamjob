// routes/dashboardRoutes.js
import express from "express";
import { getAdminAnalytics, getUserDashboard, searchJobs } from "../controllers/dashboardController.js";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN
router.get("/admin/analytics", verifyToken, verifyAdmin, getAdminAnalytics);

// USER
router.get("/user/dashboard", verifyToken, getUserDashboard);

// PUBLIC SEARCH
router.get("/jobs/search", searchJobs);

export default router;