import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Section from "../models/Section.js";
import User from "../models/User.js";
import Blog from "../models/Blog.js";
import Order from "../models/Order.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [totalProducts, totalCategories, totalSections, totalUsers, totalBlogs, totalOrders, pendingOrders] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Section.countDocuments(),
      User.countDocuments({ isDeleted: false }),
      Blog.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["Placed", "Processing"] } }),
    ]);

    const lowStockProducts = await Product.countDocuments({ quantity: { $lte: 5 } });
    const outOfStockProducts = await Product.countDocuments({ quantity: { $lte: 0 } });

    // Recent 5 products
    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("categoryId", "name")
      .populate("sectionId", "name");

    // Recent 5 orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.json({
      stats: {
        totalProducts,
        totalCategories,
        totalSections,
        totalUsers,
        totalBlogs,
        totalOrders,
        pendingOrders,
        lowStockProducts,
        outOfStockProducts,
      },
      recentProducts,
      recentOrders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
