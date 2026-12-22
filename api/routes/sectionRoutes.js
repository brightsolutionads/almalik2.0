import express from "express";
import { createSection, getSections, updateSection, deleteSection } from "../controllers/sectionController.js";
import authMiddleware from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/add", authMiddleware, upload.single("image"), createSection);
router.get("/", getSections);
router.put("/:id", authMiddleware, upload.single("image"), updateSection);
router.delete("/:id", authMiddleware, deleteSection);

export default router;
