import jwt from "jsonwebtoken";

// Admin auth middleware (existing)
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json("No token, access denied");

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json("Token missing");

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = verified.id;

    next();
  } catch (err) {
    res.status(401).json("Invalid token");
  }
};

// Customer auth middleware
export const verifyCustomer = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "No token, access denied" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (verified.role !== "customer") {
      return res.status(403).json({ message: "Access denied. Customer only." });
    }

    req.userId = verified.id;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default authMiddleware;
