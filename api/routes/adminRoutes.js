import express from "express";
import { loginAdmin, createAdmin, changeAdminPassword } from "../controllers/adminController.js";
import { getDashboardStats } from "../controllers/adminStatsController.js";
import { getAllUsers, deleteUser } from "../controllers/adminUserController.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Login route
router.post("/login", loginAdmin);

// One-time create admin route
router.post("/create", createAdmin);

// Change admin password route
router.put("/change-password", authMiddleware, changeAdminPassword);

// Admin dashboard overview stats
router.get("/stats", authMiddleware, getDashboardStats);

// User management routes
router.get("/users", authMiddleware, getAllUsers);
router.delete("/users/:id", authMiddleware, deleteUser);

export default router;
