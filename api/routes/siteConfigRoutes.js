import express from "express";
import {
  getSiteConfig,
  getAdminSiteConfig,
  updateSiteConfig,
  uploadBannerImage,
  getShippingConfig,
  updateShippingConfig,
  testSmtpConnection,
} from "../controllers/siteConfigController.js";
import authMiddleware from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", getSiteConfig);
router.get("/admin", authMiddleware, getAdminSiteConfig);
router.put("/", authMiddleware, updateSiteConfig);
router.post("/test-smtp", authMiddleware, testSmtpConnection);
router.get("/shipping", getShippingConfig);
router.put("/shipping", authMiddleware, updateShippingConfig);
router.post("/upload-banner", authMiddleware, upload.single("image"), uploadBannerImage);

export default router;
