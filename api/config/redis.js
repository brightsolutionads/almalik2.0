import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

let client = null;
let isConnected = false;

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

export const connectRedis = async () => {
  try {
    client = createClient({
      url: redisUrl,
      RESP: 2,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 5) {
            console.warn("⚠️ Redis reconnect retries exceeded. Operating without Redis caching.");
            return new Error("Redis retry count exhausted");
          }
          return Math.min(retries * 500, 3000);
        },
      },
    });

    client.on("error", (err) => {
      if (isConnected) {
        console.warn("⚠️ Redis Client Error:", err.message);
      }
      isConnected = false;
    });

    client.on("connect", () => {
      console.log("⚡ Redis connecting...");
    });

    client.on("ready", () => {
      isConnected = true;
      console.log("🚀 Redis connected & ready!");
    });

    await client.connect();
  } catch (err) {
    console.warn("⚠️ Could not connect to Redis. Application will continue seamlessly using MongoDB directly.", err.message);
    isConnected = false;
  }
};

/* Get cached data by key */
export const getCache = async (key) => {
  if (!isConnected || !client) return null;
  try {
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.warn(`Redis getCache error for key "${key}":`, err.message);
    return null;
  }
};

// Set cache with TTL (default 1800 seconds / 30 mins)
export const setCache = async (key, value, ttlSeconds = 1800) => {
  if (!isConnected || !client) return;
  try {
    await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch (err) {
    console.warn(`Redis setCache error for key "${key}":`, err.message);
  }
};

/**
 * Clear all cache keys matching a pattern (e.g. "products:*")
 */
export const clearCachePattern = async (pattern) => {
  if (!isConnected || !client) return;
  try {
    const keys = await client.keys(pattern);
    if (keys && keys.length > 0) {
      await client.del(keys);
      console.log(`🧹 Redis cleared ${keys.length} cache key(s) matching "${pattern}"`);
    }
  } catch (err) {
    console.warn(`Redis clearCachePattern error for pattern "${pattern}":`, err.message);
  }
};

export default client;
