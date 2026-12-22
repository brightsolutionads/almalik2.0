import express from "express";
import { 
  register, 
  login, 
  getMe, 
  updateMe, 
  addAddress, 
  updateAddress, 
  deleteAddress, 
  savePushSubscription 
} from "../controllers/userController.js";
import { verifyCustomer } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyCustomer, getMe);
router.put("/me", verifyCustomer, updateMe);
router.post("/address", verifyCustomer, addAddress);
router.put("/address/:addressId", verifyCustomer, updateAddress);
router.delete("/address/:addressId", verifyCustomer, deleteAddress);
router.post("/push-subscription", verifyCustomer, savePushSubscription);

export default router;

