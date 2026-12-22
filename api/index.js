import dotenv from "dotenv";
dotenv.config();
import http from "http";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { initWebSocket } from "./services/websocketService.js";
import productRoutes from "./routes/productRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import sectionRoutes from "./routes/sectionRoutes.js";
import contactRoutes from "./routes/contact.js";
import userRoutes from "./routes/userRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import siteConfigRoutes from "./routes/siteConfigRoutes.js";
import path from 'path';

const __dirname = path.resolve();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();
connectRedis();

app.use("/api/products", productRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/section", sectionRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/site-config", siteConfigRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, '/client/dist')));

app.all('/*splat', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

// Create HTTP server & attach WebSocket engine
const server = http.createServer(app);
initWebSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () =>
  console.log(`🚀 Server & WebSocket running on port ${PORT}`)
);

