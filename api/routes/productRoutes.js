import express from "express";
import {
  addProduct,
  getProducts,
  getSingleProduct,
  deleteProduct,
  updateProduct,
  getFilters,
} from "../controllers/productController.js";

import upload from "../middleware/upload.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

//////////////////////////////////////////////////
// PUBLIC ROUTES
//////////////////////////////////////////////////

// Get all cars + filters
router.get("/", getProducts);
router.get("/filters", getFilters);

// Get single car
router.get("/:id", getSingleProduct);

//////////////////////////////////////////////////
// ADMIN ROUTES
//////////////////////////////////////////////////

// Add car (multiple images)
router.post(
  "/add",
  authMiddleware,
  upload.array("images", 30),
  addProduct
);

// Update car
router.put(
  "/:id",
  authMiddleware,
  upload.array("images", 30),
  updateProduct
);

// Delete car
router.delete("/:id", authMiddleware, deleteProduct);

export default router;
