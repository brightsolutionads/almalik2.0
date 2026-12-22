import fs from "fs";
import path from "path";
import Product from "../models/Product.js";
import { getCache, setCache, clearCachePattern } from "../config/redis.js";

/* helper → get local file path */
const getLocalFilePath = (file) => {
  return `/uploads/${file.filename}`;
};

export const addProduct = async (req, res) => {
  try {
    let imageUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        imageUrls.push(getLocalFilePath(file)); // save url
      }
    }

    const newProduct = new Product({
      ...req.body,
      images: imageUrls,
    });

    await newProduct.save();
    await clearCachePattern("products:*");

    res.status(201).json({
      message: "Product added successfully",
      product: newProduct,
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};

export const getProducts = async (req, res) => {
  try {
    const cacheKey = `products:list:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.json(cachedData);

    const {
      page = 1, limit = 18, search, categoryId, sectionId, brand, color, sort, maxPrice,
      featured, quantity } = req.query;

    const filter = {};
    if (categoryId) filter.categoryId = categoryId;
    if (sectionId) filter.sectionId = sectionId;
    if (search) filter.$or = [
      { brand: new RegExp(search, "i") },
      { productName: new RegExp(search, "i") }
    ];
    if (brand) filter.brand = brand;
    if (color) filter.color = color;
    if (quantity) {
      if (quantity === "in_stock") {
        filter.quantity = { $gt: 0 };
      } else if (quantity === "out_of_stock") {
        filter.quantity = { $lte: 0 };
      } else if (quantity === "low_stock") {
        filter.quantity = { $gt: 0, $lte: 10 };
      } else if (quantity === "critical_stock") {
        filter.quantity = { $gt: 0, $lte: 5 };
      } else if (!isNaN(Number(quantity))) {
        filter.quantity = Number(quantity);
      }
    }
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (featured === 'true') filter.featured = true;
    if (featured === 'false') filter.featured = { $ne: true };

    let sortOption = {};
    switch (sort) {
      case 'newest': sortOption = { createdAt: -1 }; break;
      case 'oldest': sortOption = { createdAt: 1 }; break;
      case 'priceLow': sortOption = { price: 1 }; break;
      case 'priceHigh': sortOption = { price: -1 }; break;
      default: sortOption = { createdAt: -1 };
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("sectionId categoryId")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const responseData = {
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
    };

    await setCache(cacheKey, responseData, 1800);
    res.json(responseData);
  } catch (err) {
    console.error("Error in getProducts:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get all filter options
export const getFilters = async (req, res) => {
  try {
    const cacheKey = `products:filters:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.json(cachedData);

    const { sectionId, categoryId } = req.query;
    const query = {};
    if (sectionId) query.sectionId = sectionId;
    if (categoryId) query.categoryId = categoryId;

    const rawBrands = await Product.distinct("brand", query);
    const rawModels = await Product.distinct("model", query);
    const rawColors = await Product.distinct("color", query);

    const brands = [...new Set(rawBrands.filter(Boolean).map(b => b.trim().toUpperCase()))];
    const models = [...new Set(rawModels.filter(Boolean).map(m => m.trim().toUpperCase()))];
    const colors = [...new Set(rawColors.filter(Boolean).map(c => c.trim().toUpperCase()))];

    const responseData = { brands, models, colors };
    await setCache(cacheKey, responseData, 3600);
    res.json(responseData);
  } catch (err) {
    console.error("Error fetching filter options:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const cacheKey = `products:single:${req.params.id}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.json(cachedData);

    const product = await Product.findById(req.params.id).populate("sectionId categoryId");
    if (product) {
      await setCache(cacheKey, product, 1800);
    }
    res.json(product);
  } catch (err) {
    res.status(500).json(err.message);
  }
};

//////////////////////////////////////////////////////////////
// DELETE Product + IMAGES
//////////////////////////////////////////////////////////////
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    // Collect all image paths to delete from disk
    const imagesToDelete = new Set();
    if (Array.isArray(product.images)) {
      product.images.forEach(img => img && imagesToDelete.add(img));
    }
    if (product.mainImage) {
      imagesToDelete.add(product.mainImage);
    }

    for (const img of imagesToDelete) {
      if (typeof img === "string" && img.startsWith("/uploads/")) {
        const filePath = path.join(process.cwd(), "uploads", path.basename(img));
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (unlinkErr) {
            console.error("Failed to delete product image from disk:", img, unlinkErr.message);
          }
        }
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    await clearCachePattern("products:*");
    res.json({ success: true, message: "Product and associated images deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Failed to delete product" });
  }
};

//////////////////////////////////////////////////////////////
// UPDATE Product
//////////////////////////////////////////////////////////////
export const updateProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const existingProduct = await Product.findById(productId);

    if (!existingProduct) return res.status(404).json("Product not found");


    // If existingImages is not sent in the body (e.g. a partial update like featured toggle),
    // preserve the product's current images instead of wiping them.
    let existingImages;
    if (req.body.existingImages !== undefined) {
      existingImages = Array.isArray(req.body.existingImages)
        ? req.body.existingImages
        : [req.body.existingImages];
    } else {
      existingImages = existingProduct.images || [];
    }


    let newImageUrls = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        newImageUrls.push(getLocalFilePath(file));
      }
    }

    const allImages = [...existingImages, ...newImageUrls];

    let mainImage = req.body.mainImage;

    if (!mainImage || !allImages.includes(mainImage)) {
      mainImage = allImages[0];
    }

    const removedImages = existingProduct.images.filter(
      img => !allImages.includes(img)
    );

    for (const img of removedImages) {
      try {
        if (img && img.startsWith("/uploads/")) {
          const filePath = path.join(process.cwd(), "uploads", path.basename(img));
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      } catch (err) {
        console.log("Failed to delete local image:", img, err.message);
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      {
        ...req.body,
        images: allImages,
        mainImage: mainImage,
      },
      { returnDocument: 'after' }
    );

    await clearCachePattern("products:*");

    res.status(200).json(updatedProduct);

  } catch (err) {
    console.log(err);
    res.status(500).json("Failed to update product");
  }
};


