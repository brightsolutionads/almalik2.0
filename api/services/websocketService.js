import { WebSocketServer, WebSocket } from "ws";

let wss = null;

/**
 * Initialize WebSocket Server attached to the main HTTP Server
 */
export const initWebSocket = (server) => {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws, req) => {
    // Send immediate confirmation of active WebSocket connection
    ws.send(
      JSON.stringify({
        type: "CONNECTED",
        message: "Real-time WebSocket connection established with Al Malik engine",
        timestamp: Date.now(),
      })
    );

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw);
        if (msg.type === "PING") {
          ws.send(JSON.stringify({ type: "PONG", timestamp: Date.now() }));
        }
      } catch (e) {
        // Ignore unparseable frames
      }
    });

    ws.on("error", (err) => {
      console.warn("WebSocket client connection error:", err.message);
    });
  });

  console.log("⚡ Real-time WebSocket server initialized on route /ws");
  return wss;
};

/**
 * Broadcast an event payload to all currently connected clients instantly
 */
export const broadcastEvent = (type, data) => {
  if (!wss) return;

  const payload = JSON.stringify({
    type,
    data,
    timestamp: Date.now(),
  });

  let recipientCount = 0;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(payload);
        recipientCount++;
      } catch (err) {
        console.warn("WebSocket broadcast frame send error:", err.message);
      }
    }
  });

  console.log(`📡 WebSocket broadcasted [${type}] to ${recipientCount} active client(s)`);
};

export const broadcastSiteConfig = (config) => {
  const configObj = config?.toObject ? config.toObject() : config;
  broadcastEvent("SITE_CONFIG_UPDATED", configObj);
};

export const broadcastShippingConfig = (shipping) => {
  const shippingObj = shipping instanceof Map ? Object.fromEntries(shipping) : shipping;
  broadcastEvent("SHIPPING_CONFIG_UPDATED", shippingObj);
};

export const broadcastOrderUpdate = (order) => {
  const orderObj = order?.toObject ? order.toObject() : order;
  broadcastEvent("ORDER_UPDATED", orderObj);
};

export const broadcastOrderDelete = (data) => {
  broadcastEvent("ORDER_DELETED", data);
};

export const broadcastNewOrder = (order) => {
  const orderObj = order?.toObject ? order.toObject() : order;
  broadcastEvent("ORDER_CREATED", orderObj);
};

export default {
  initWebSocket,
  broadcastEvent,
  broadcastSiteConfig,
  broadcastShippingConfig,
  broadcastOrderUpdate,
  broadcastOrderDelete,
  broadcastNewOrder,
};
