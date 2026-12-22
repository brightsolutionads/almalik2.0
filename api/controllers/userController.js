import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Helper: normalize UAE phone to standard format +9715XXXXXXXX
export const normalizeUAEPhone = (phoneStr) => {
  if (!phoneStr) return null;
  // Remove all non-digits except a leading +
  let cleaned = phoneStr.trim().replace(/[\s\-\(\)]/g, "");

  if (cleaned.startsWith("+971")) {
    cleaned = cleaned.substring(4);
  } else if (cleaned.startsWith("00971")) {
    cleaned = cleaned.substring(5);
  } else if (cleaned.startsWith("971")) {
    cleaned = cleaned.substring(3);
  }

  // If user entered 0502233444 or 502233444
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.substring(1);
  }

  // Now cleaned must be 9 digits starting with 5 (e.g. 502020786)
  const uaeRegex = /^5[0-9]{8}$/;
  if (!uaeRegex.test(cleaned)) {
    return null;
  }

  return `+971${cleaned}`;
};

// 1. Register
export const register = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    if (!fullName || !email || !password || !phone) {
      return res.status(400).json({ message: "Full name, email, phone, and password are required" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const formattedPhone = normalizeUAEPhone(phone);
    if (!formattedPhone) {
      return res.status(400).json({
        message: "Invalid UAE mobile number. Format: 0502233444 or 502233444 (+971 added automatically)"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    // Check unique email
    const existingEmail = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingEmail) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // Check unique phone
    const existingPhone = await User.findOne({ phone: formattedPhone });
    if (existingPhone) {
      return res.status(400).json({ message: "Mobile number is already registered with another account" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: formattedPhone,
      password: hashedPassword,
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id, role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        addresses: user.addresses || [],
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      return res.status(400).json({ message: `This ${field} is already in use.` });
    }
    res.status(500).json({ message: err.message });
  }
};

// 2. Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim(), isDeleted: false });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Your account has been suspended" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: "customer" },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        addresses: user.addresses || [],
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Get Logged In User Profile
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user || user.isDeleted) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Update Profile
export const updateMe = async (req, res) => {
  try {
    const { fullName, email, phone, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId);
    if (!user || user.isDeleted) {
      return res.status(404).json({ message: "User not found" });
    }

    if (fullName) user.fullName = fullName.trim();

    // Editable email with uniqueness check
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const cleanEmail = email.toLowerCase().trim();
      if (!emailRegex.test(cleanEmail)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      if (cleanEmail !== user.email) {
        const emailExists = await User.findOne({ email: cleanEmail, _id: { $ne: user._id } });
        if (emailExists) {
          return res.status(400).json({ message: "Email is already in use by another account" });
        }
        user.email = cleanEmail;
      }
    }

    if (phone) {
      const formattedPhone = normalizeUAEPhone(phone);
      if (!formattedPhone) {
        return res.status(400).json({
          message: "Invalid UAE mobile number. Format: 0502233444 or 502233444"
        });
      }

      if (formattedPhone !== user.phone) {
        const phoneExists = await User.findOne({ phone: formattedPhone, _id: { $ne: user._id } });
        if (phoneExists) {
          return res.status(400).json({ message: "Mobile number is already registered to another account" });
        }
        user.phone = formattedPhone;
        // Also update any address phone to stay in sync
        user.addresses.forEach(addr => {
          addr.phone = formattedPhone;
        });
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required to set a new password" });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters" });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();
    res.json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "field";
      return res.status(400).json({ message: `This ${field} is already in use.` });
    }
    res.status(500).json({ message: err.message });
  }
};

// 5. Add Address (auto-uses user registered mobile number)
export const addAddress = async (req, res) => {
  try {
    const { label, fullName, emirate, area, buildingName, flatNo, landmark, isDefault } = req.body;
    if (!fullName || !emirate || !area) {
      return res.status(400).json({ message: "Full name, emirate, and area are required" });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (isDefault) {
      user.addresses.forEach(addr => { addr.isDefault = false; });
    }

    const newAddress = {
      label: label || "Home",
      fullName,
      phone: user.phone, // Always auto-use verified account phone
      emirate,
      area,
      buildingName,
      flatNo,
      landmark,
      isDefault: isDefault || user.addresses.length === 0,
    };

    user.addresses.push(newAddress);
    await user.save();

    res.status(201).json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 6. Update Address
export const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const { label, fullName, emirate, area, buildingName, flatNo, landmark, isDefault } = req.body;

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const addr = user.addresses.id(addressId);
    if (!addr) return res.status(404).json({ message: "Address not found" });

    if (isDefault) {
      user.addresses.forEach(a => { a.isDefault = false; });
    }

    if (label) addr.label = label;
    if (fullName) addr.fullName = fullName;
    addr.phone = user.phone; // Keep in sync with user's phone
    if (emirate) addr.emirate = emirate;
    if (area) addr.area = area;
    if (buildingName !== undefined) addr.buildingName = buildingName;
    if (flatNo !== undefined) addr.flatNo = flatNo;
    if (landmark !== undefined) addr.landmark = landmark;
    if (isDefault !== undefined) addr.isDefault = isDefault;

    await user.save();
    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 7. Delete Address
export const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.addresses.pull({ _id: addressId });
    await user.save();

    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 8. Save Push Subscription
export const savePushSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.pushSubscription = req.body.subscription;
    await user.save();

    res.json({ message: "Push subscription saved" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
