import Admin from "../models/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ---------------------------
// 1️⃣ Admin Login
// ---------------------------
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json("Admin not found");

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(400).json("Wrong password");

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({ token });
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// ---------------------------
// 2️⃣ One-Time Admin Creation
// ---------------------------
export const createAdmin = async (req, res) => {
  try {
    // Check if admin already exists
    const existing = await Admin.findOne({});
    if (existing)
      return res.status(400).json(
        "Admin already exists. This route is now disabled."
      );

    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = new Admin({
      email,
      password: hashedPassword,
    });

    await admin.save();
    res.json("Admin created successfully!");
  } catch (err) {
    res.status(500).json(err.message);
  }
};

// ---------------------------
// 3️⃣ Change Admin Password
// ---------------------------
export const changeAdminPassword = async (req, res) => {
  try {
    const adminId = req.adminId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long." });
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin account not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    const isSame = await bcrypt.compare(newPassword, admin.password);
    if (isSame) {
      return res.status(400).json({ message: "New password cannot be the same as the current password." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();

    res.json({ message: "Password updated successfully!" });
  } catch (err) {
    console.error("Change admin password error:", err);
    res.status(500).json({ message: err.message || "Failed to update password." });
  }
};
