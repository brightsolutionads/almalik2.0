import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAdminAllOrders,
  exportOrdersAdmin,
  updateAdminOrder,
  updateOrderStatus,
  requestOrderCancellation,
  handleAdminCancellation,
  processAdminRefund,
  deleteAdminOrder,
} from "../controllers/orderController.js";
import authMiddleware, { verifyCustomer } from "../middleware/auth.js";

const router = express.Router();

// ── Admin Protected Routes ──
router.get("/admin/all", authMiddleware, getAdminAllOrders);
router.get("/admin/export", authMiddleware, exportOrdersAdmin);
router.patch("/admin/:id", authMiddleware, updateAdminOrder);
router.patch("/admin/:id/cancellation", authMiddleware, handleAdminCancellation);
router.patch("/admin/:id/refund", authMiddleware, processAdminRefund);
router.delete("/admin/:id", authMiddleware, deleteAdminOrder);
router.get("/admin/:id", authMiddleware, getOrderById);

// ── Customer Protected Routes ──
router.post("/", verifyCustomer, createOrder);
router.get("/my-orders", verifyCustomer, getMyOrders);
router.get("/:id", verifyCustomer, getOrderById);
router.post("/:id/cancel-request", verifyCustomer, requestOrderCancellation);

// Status update (compatibility)
router.patch("/:id/status", updateOrderStatus);

export default router;
