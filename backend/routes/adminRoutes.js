// import express from "express";
// import { verifyToken, adminOnly } from "../middleware/authMiddleware.js";
// import User from "../models/User.js";

// const router = express.Router();

// // Get all users (Admin only)
// router.get("/users", verifyToken, adminOnly, async (req, res) => {
//   const users = await User.find().select("-password");
//   res.json({ message: "All users fetched", users });
// });

// export default router;
