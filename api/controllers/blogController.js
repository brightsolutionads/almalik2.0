import Blog from "../models/Blog.js";
import fs from "fs";
import path from "path";
import { getCache, setCache, clearCachePattern } from "../config/redis.js";

const getLocalFilePath = (file) => {
  return `/uploads/${file.filename}`;
};

export const addBlog = async (req, res) => {
  try {
    const { title, description, content } = req.body;

    if (!title || !description || !content)
      return res.status(400).json("All fields are required");

    let imageUrl = "";

    if (req.file) {
      imageUrl = getLocalFilePath(req.file);
    }

    const newBlog = new Blog({
      title,
      description,
      content,
      image: imageUrl,
    });

    await newBlog.save();
    await clearCachePattern("blogs:*");

    res.status(201).json({
      message: "Blog added successfully",
      blog: newBlog,
    });
  } catch (err) {
    res.status(500).json(err.message);
  }
};


export const getBlogs = async (req, res) => {
  try {
    const cacheKey = `blogs:list:${JSON.stringify(req.query)}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.json(cachedData);

    const { sort, page = 1, limit = 10 } = req.query;

    let query = Blog.find();

    // Default latest first
    if (!sort || sort === "latest") query.sort({ createdAt: -1 });
    else if (sort === "oldest") query.sort({ createdAt: 1 });

    const skipIndex = (Number(page) - 1) * Number(limit);
    query = query.skip(skipIndex).limit(Number(limit));

    const blogs = await query;
    const totalBlogs = await Blog.countDocuments();
    
    const responseData = { blogs, totalBlogs };
    await setCache(cacheKey, responseData, 1800);
    res.json(responseData);
  } catch (err) {
    res.status(500).json(err.message);
  }
};


export const getSingleBlog = async (req, res) => {
  try {
    const cacheKey = `blogs:single:${req.params.id}`;
    const cachedData = await getCache(cacheKey);
    if (cachedData) return res.json(cachedData);

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json("Blog not found");

    await setCache(cacheKey, blog, 1800);
    res.json(blog);
  } catch (err) {
    res.status(500).json("Invalid blog ID");
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json("Blog not found");

    // delete image from local uploads
    if (blog.image && blog.image.startsWith("/uploads/")) {
      const filePath = path.join(process.cwd(), "uploads", path.basename(blog.image));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Blog.findByIdAndDelete(req.params.id);
    await clearCachePattern("blogs:*");
    res.json("Blog deleted successfully");
  } catch (err) {
    res.status(500).json(err.message);
  }
};

export const updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const existingBlog = await Blog.findById(blogId);

    if (!existingBlog) return res.status(404).json("Blog not found");

    let imageUrl = existingBlog.image;

    // If new image uploaded → delete old + set new
    if (req.file) {
      if (existingBlog.image && existingBlog.image.startsWith("/uploads/")) {
        const filePath = path.join(process.cwd(), "uploads", path.basename(existingBlog.image));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      imageUrl = getLocalFilePath(req.file);
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      blogId,
      {
        title: req.body.title,
        description: req.body.description,
        content: req.body.content,
        image: imageUrl,
      },
      { returnDocument: 'after' }
    );

    await clearCachePattern("blogs:*");

    res.status(200).json(updatedBlog);
  } catch (err) {
    res.status(500).json("Failed to update blog");
  }
};

