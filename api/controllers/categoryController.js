import Category from "../models/Category.js";
import Product from "../models/Product.js";
import path from "path";
import fs from "fs";
import { getCache, setCache, clearCachePattern } from "../config/redis.js";

// CREATE CATEGORY
export const createCategory = async (req, res) => {
  try {
    const { name, sectionId } = req.body;

    if (!name || !sectionId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const isCategoryExists = await Category.exists({ name, sectionId });
    if (isCategoryExists) {
      return res.status(400).json({
        success: false,
        message: "Category Already Exists",
      });
    }

    const newCategory = new Category({
      name,
      sectionId
    });

    await newCategory.save();
    await clearCachePattern("category:*");
    await clearCachePattern("products:*");

    res.status(201).json({
      success: true,
      message: "Category added successfully",
      data: newCategory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating category",
      error: error.message,
    });
  }
};


// GET ALL categories
export const getCategories = async (req, res) => {
  try {
    const cacheKey = `category:list:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.status(200).json(cachedData);

    const { page = 1, limit = 10, categoryName = "", sectionId, categoryId } = req.query
    const query = {}
    if (categoryName) {
      query.name = { $regex: categoryName, $options: "i" }
    }
    if (sectionId) {
      query.sectionId = sectionId
    } else if (categoryId) {
      const cat = await Category.findById(categoryId);
      if (cat) query.sectionId = cat.sectionId;
    }
    const categories = await Category.find(query).populate("sectionId", "name").sort({ createdAt: -1, _id: -1 }).skip(Number(page - 1) * limit).limit(Number(limit));
    const totalCategories = await Category.countDocuments(query);
    
    const responseData = {
      success: true,
      totalCategories,
      page: Number(page),
      data: categories,
    };

    await setCache(cacheKey, responseData, 3600);
    res.status(200).json(responseData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    });
  }
};

// UPDATE Category
export const updateCategory = async (req, res) => {
  try {
    const { name, sectionId } = req.body;

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      { name, sectionId },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    await clearCachePattern("category:*");
    await clearCachePattern("products:*");

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating category",
      error: error.message,
    });
  }
};

// DELETE Category
export const deleteCategory = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Prevent deletion if category is linked to any products
    const linkedProductCount = await Product.countDocuments({ categoryId });
    if (linkedProductCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category "${category.name}". It is currently linked to ${linkedProductCount} product(s). Please delete or reassign those products first.`,
      });
    }

    // If category has an uploaded image, delete it from disk
    if (category.image && typeof category.image === "string" && category.image.startsWith("/uploads/")) {
      const filePath = path.join(process.cwd(), "uploads", path.basename(category.image));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error("Failed to delete category image:", err.message);
        }
      }
    }

    await Category.findByIdAndDelete(categoryId);
    await clearCachePattern("category:*");
    await clearCachePattern("products:*");

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting category",
      error: error.message,
    });
  }
};

