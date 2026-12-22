import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  reorderItems,
} from "../controllers/cartController.js";
import { verifyCustomer } from "../middleware/auth.js";

const router = express.Router();

router.use(verifyCustomer); // All cart routes require customer token

router.get("/", getCart);
router.post("/add", addToCart);
router.put("/item/:itemId", updateCartItem);
router.delete("/item/:itemId", removeCartItem);
router.delete("/clear", clearCart);
router.post("/reorder/:orderId", reorderItems);

export default router;
