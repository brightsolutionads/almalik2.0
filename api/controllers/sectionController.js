import Section from "../models/Section.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import path from "path";
import fs from "fs";
import { getCache, setCache, clearCachePattern } from "../config/redis.js";

const getLocalFilePath = (file) => {
  return `/uploads/${file.filename}`;
};

// CREATE SECTION
export const createSection = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const isSectionExists = await Section.exists({ name });
    if (isSectionExists) {
      return res.status(400).json({
        success: false,
        message: "Section Already Exists",
      });
    }

    const newSection = new Section({
      name,
      image: req.file ? getLocalFilePath(req.file) : "",
    });

    await newSection.save();
    await clearCachePattern("section:*");
    await clearCachePattern("products:*");

    res.status(201).json({
      success: true,
      message: "Section added successfully",
      data: newSection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating section",
      error: error.message,
    });
  }
};


// GET ALL SECTIONS
export const getSections = async (req, res) => {
  try {
    const cacheKey = `section:list:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.status(200).json(cachedData);

    const {page = 1, limit = 10} = req.query
    const sections = await Section.find().sort({ createdAt: -1, _id: -1 }).skip(Number(page - 1) * limit).limit(Number(limit));
    const totalSections = await Section.countDocuments();
    
    const responseData = {
      success: true,
      totalSections,
      page: Number(page),
      data: sections,
    };

    await setCache(cacheKey, responseData, 3600);
    res.status(200).json(responseData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching sections",
      error: error.message,
    });
  }
};

// UPDATE SECTION
export const updateSection = async (req, res) => {
  try {
    const sectionId = req.params.id;
    const existingSection = await Section.findById(sectionId);

    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: "Section not found",
      });
    }

    let imageUrl = existingSection.image;

    // If new image uploaded → delete old + set new
    if (req.file) {
      if (existingSection.image && existingSection.image.startsWith("/uploads/")) {
        const filePath = path.join(process.cwd(), "uploads", path.basename(existingSection.image));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      imageUrl = getLocalFilePath(req.file);
    }

    const updatedSection = await Section.findByIdAndUpdate(
      sectionId,
      {
        name: req.body.name,
        image: imageUrl,
      },
      { returnDocument: 'after' }
    );

    await clearCachePattern("section:*");
    await clearCachePattern("products:*");

    res.status(200).json({
      success: true,
      message: "Section updated successfully",
      data: updatedSection,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to update section",
      error: err.message,
    });
  }
};

// DELETE SECTION
export const deleteSection = async (req, res) => {
  try {
    const sectionId = req.params.id;
    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found",
      });
    }

    // Prevent deletion if section is linked to any products
    const linkedProductCount = await Product.countDocuments({ sectionId });
    if (linkedProductCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete section "${section.name}". It is currently linked to ${linkedProductCount} product(s). Please delete or reassign those products first.`,
      });
    }

    // Prevent deletion if section is linked to any categories
    const linkedCategoryCount = await Category.countDocuments({ sectionId });
    if (linkedCategoryCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete section "${section.name}". It is currently linked to ${linkedCategoryCount} category(ies). Please delete or reassign those categories first.`,
      });
    }

    // Delete section image from uploads folder
    if (section.image && typeof section.image === "string" && section.image.startsWith("/uploads/")) {
      const filePath = path.join(process.cwd(), "uploads", path.basename(section.image));
      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error("Failed to delete section image from disk:", err.message);
        }
      }
    }

    await Section.findByIdAndDelete(sectionId);
    await clearCachePattern("section:*");
    await clearCachePattern("products:*");

    res.status(200).json({
      success: true,
      message: "Section and its image deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting section",
      error: error.message,
    });
  }
};

