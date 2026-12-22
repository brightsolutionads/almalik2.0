import Review from "../models/Review.js";
import { getCache, setCache, clearCachePattern } from "../config/redis.js";

// CREATE REVIEW
export const createReview = async (req, res) => {
  try {
    const { name, description, star } = req.body;

    if (!name || !description || !star) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const newReview = new Review({
      name,
      description,
      star,
    });

    await newReview.save();
    await clearCachePattern("reviews:*");

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: newReview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating review",
      error: error.message,
    });
  }
};


// GET ALL REVIEWS
export const getReviews = async (req, res) => {
  try {
    const cacheKey = `reviews:list:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.status(200).json(cachedData);

    const {page = 1, limit = 10} = req.query
    const reviews = await Review.find().sort({ _id: -1 }).skip(Number(page - 1) * limit).limit(Number(limit));
    const totalReviews = await Review.countDocuments();
    
    const responseData = {
      success: true,
      totalReviews,
      page: Number(page),
      data: reviews,
    };

    await setCache(cacheKey, responseData, 1800);
    res.status(200).json(responseData);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching reviews",
      error: error.message,
    });
  }
};

// UPDATE REVIEW
export const updateReview = async (req, res) => {
  try {
    const { name, description, star } = req.body;

    const updatedReview = await Review.findByIdAndUpdate(
      req.params.id,
      { name, description, star },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await clearCachePattern("reviews:*");

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: updatedReview,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating review",
      error: error.message,
    });
  }
};

// DELETE REVIEW
export const deleteReview = async (req, res) => {
  try {
    const deletedReview = await Review.findByIdAndDelete(req.params.id);

    if (!deletedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await clearCachePattern("reviews:*");

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting review",
      error: error.message,
    });
  }
};

