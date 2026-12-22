import Order, { generateNextOrderNumber, generateOrderNumber } from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";
import SiteConfig from "../models/SiteConfig.js";
import {
  broadcastOrderUpdate,
  broadcastOrderDelete,
  broadcastNewOrder,
} from "../services/websocketService.js";
import {
  sendCustomerOrderReceipt,
  sendAdminOrderAlert,
  sendCustomerStatusUpdate,
  sendAdminCancellationRequest,
  sendCustomerCancellationApproved,
  sendCustomerCancellationRejected,
  sendCustomerRefundConfirmation,
} from "../services/emailService.js";

const UAE_SHIPPING_RATES = {
  Dubai: 15,
  Sharjah: 20,
  Ajman: 20,
  "Abu Dhabi": 25,
  "Ras Al Khaimah": 30,
  "Umm Al Quwain": 30,
  Fujairah: 35,
};

const FREE_DELIVERY_THRESHOLD = 200;
const VAT_RATE = 0.05;

// POST /api/orders - Place order with stock control & trial card payment
export const createOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const { shippingAddress, deliveryNotes, paymentMethod = "card" } = req.body;

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.emirate || !shippingAddress.area) {
      return res.status(400).json({ message: "Complete UAE delivery address is required." });
    }

    // Fetch user details for contact snapshot
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Customer account not found." });
    }

    // Retrieve active cart items
    let cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty. Add items before checking out." });
    }

    // ── 1. STOCK VALIDATION & SNAPSHOT PREPARATION ──
    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = await Product.findById(item.productId?._id || item.productId);
      if (!product) {
        return res.status(400).json({
          message: `One of your cart items is no longer available in our store catalog.`,
        });
      }

      // Check stock availability
      if (product.quantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.productName}". Only ${product.quantity} unit(s) remaining in stock. Please reduce your quantity.`,
        });
      }

      const itemPrice = Number(product.price || item.price || 0);
      const lineTotal = itemPrice * item.quantity;
      subtotal += lineTotal;

      orderItems.push({
        productId: product._id,
        productName: product.productName,
        image: product.images?.[0] || "",
        brand: product.brand || "",
        model: product.model || "",
        price: itemPrice,
        quantity: item.quantity,
        total: parseFloat(lineTotal.toFixed(2)),
      });
    }

    // ── 2. UAE SHIPPING & 5% VAT CALCULATION (DYNAMIC FROM SITE CONFIG) ──
    let shippingRates = UAE_SHIPPING_RATES;
    let freeDeliveryThreshold = FREE_DELIVERY_THRESHOLD;
    let freeDeliveryEnabled = true;
    let vatRate = VAT_RATE;

    try {
      const siteConfig = await SiteConfig.findOne().lean();
      if (siteConfig?.shipping) {
        if (siteConfig.shipping.rates) {
          const loadedRates = siteConfig.shipping.rates instanceof Map 
            ? Object.fromEntries(siteConfig.shipping.rates) 
            : siteConfig.shipping.rates;
          shippingRates = { ...UAE_SHIPPING_RATES, ...loadedRates };
        }
        if (siteConfig.shipping.freeDeliveryEnabled !== undefined) {
          freeDeliveryEnabled = siteConfig.shipping.freeDeliveryEnabled;
        }
        if (siteConfig.shipping.freeDeliveryThreshold !== undefined) {
          freeDeliveryThreshold = Number(siteConfig.shipping.freeDeliveryThreshold);
        }
        if (siteConfig.shipping.vatRate !== undefined) {
          vatRate = Number(siteConfig.shipping.vatRate);
        }
      }
    } catch (cfgErr) {
      console.warn("⚠️ Could not load dynamic shipping config, using defaults:", cfgErr.message);
    }

    const emirateRate = Number(shippingRates[shippingAddress.emirate] ?? 15);
    const isFreeDelivery = freeDeliveryEnabled && subtotal >= freeDeliveryThreshold;
    const shippingFee = isFreeDelivery ? 0 : emirateRate;
    const taxableAmount = subtotal + shippingFee;
    const vat = parseFloat((taxableAmount * vatRate).toFixed(2));
    const grandTotal = parseFloat((taxableAmount + vat).toFixed(2));

    // ── 3. GENERATE SEQUENTIAL ORDER NUMBER (AM0001...) ──
    const orderNumber = await generateNextOrderNumber();

    // ── 4. ATOMIC STOCK DEDUCTION (quantity - ordered_qty) ──
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { quantity: -item.quantity },
      });
    }

    // ── 5. ESTIMATED DELIVERY DATE (1-2 business days across UAE) ──
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + (shippingAddress.emirate === "Dubai" ? 1 : 2));

    // ── 6. CREATE ORDER ENGINE RECORD ──
    const newOrder = new Order({
      orderNumber,
      userId,
      customer: {
        fullName: shippingAddress.fullName || user.fullName,
        email: user.email,
        phone: shippingAddress.phone || user.phone,
      },
      items: orderItems,
      shippingAddress: {
        label: shippingAddress.label || "Home",
        fullName: shippingAddress.fullName,
        phone: shippingAddress.phone,
        emirate: shippingAddress.emirate,
        area: shippingAddress.area,
        buildingName: shippingAddress.buildingName || "",
        flatNo: shippingAddress.flatNo || "",
        landmark: shippingAddress.landmark || "",
      },
      pricing: {
        subtotal: parseFloat(subtotal.toFixed(2)),
        shippingFee: parseFloat(shippingFee.toFixed(2)),
        vat,
        grandTotal,
      },
      payment: {
        method: paymentMethod, // "card"
        status: "Paid", // Bypass trial mode sets to Paid
        transactionId: `TXN-TRIAL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        isTrialBypass: true,
      },
      status: "Placed",
      tracking: {
        courier: "Al Malik Express",
        trackingNumber: `TRK-${orderNumber}`,
        trackingUrl: "",
      },
      statusTimeline: [
        {
          status: "Placed",
          timestamp: new Date(),
          note: "Order confirmed & placed successfully (Card Trial Payment Mode).",
        },
      ],
      deliveryNotes: deliveryNotes || "",
      estimatedDelivery,
    });

    await newOrder.save();

    // Broadcast new order via WebSocket
    broadcastNewOrder(newOrder);

    // ── 7. CLEAR CUSTOMER CART ──
    await Cart.findOneAndUpdate({ userId }, { $set: { items: [] } });

    // ── 8. EMAIL NOTIFICATIONS (CUSTOMER RECEIPT + ADMIN SALES ALERT) ──
    sendCustomerOrderReceipt(newOrder).catch((e) => console.error("Email error:", e));
    sendAdminOrderAlert(newOrder).catch((e) => console.error("Email alert error:", e));

    res.status(201).json({
      success: true,
      message: `Order ${orderNumber} placed successfully!`,
      order: newOrder,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ message: err.message || "Failed to process order." });
  }
};

// GET /api/orders/my-orders - Customer order history
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const { status, search, page = 1, limit = 15 } = req.query;

    const query = { userId };

    if (status && status !== "All") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "items.productName": { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 15;
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Order.countDocuments(query),
    ]);

    res.json({
      orders,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    console.error("Fetch orders error:", err);
    res.status(500).json({ message: "Failed to retrieve orders." });
  }
};

// GET /api/orders/:id - Customer / Admin order detail invoice
export const getOrderById = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    // Search by _id or orderNumber
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { orderNumber: id };

    const order = await Order.findOne(query).lean();
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Customer can only view their own orders (unless req.adminId exists)
    if (userId && order.userId.toString() !== userId.toString() && !req.adminId) {
      return res.status(403).json({ message: "Unauthorized to access this order." });
    }

    res.json({ order });
  } catch (err) {
    console.error("Get order detail error:", err);
    res.status(500).json({ message: "Failed to load order details." });
  }
};

// ── ADMIN ENDPOINTS ──

// GET /api/orders/admin/all - Admin order list with filters & status counts
export const getAdminAllOrders = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status && status !== "All") {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "customer.fullName": { $regex: search, $options: "i" } },
        { "customer.email": { $regex: search, $options: "i" } },
        { "customer.phone": { $regex: search, $options: "i" } },
        { "shippingAddress.emirate": { $regex: search, $options: "i" } },
        { "items.productName": { $regex: search, $options: "i" } },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const [orders, total, counts] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Order.countDocuments(query),
      Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    const statusCounts = { All: 0, Placed: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0, Refunded: 0 };
    let totalAll = 0;
    counts.forEach((c) => {
      if (statusCounts[c._id] !== undefined) {
        statusCounts[c._id] = c.count;
      }
      totalAll += c.count;
    });
    statusCounts.All = totalAll;

    res.json({
      orders,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      statusCounts,
    });
  } catch (err) {
    console.error("Admin all orders error:", err);
    res.status(500).json({ message: "Failed to retrieve orders." });
  }
};

// GET /api/orders/admin/export - Export full order datasets for Excel / CSV & UAE VAT
export const exportOrdersAdmin = async (req, res) => {
  try {
    const { status, startDate, endDate, search } = req.query;
    const query = {};

    if (status && status !== "All") {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "customer.fullName": { $regex: search, $options: "i" } },
        { "customer.email": { $regex: search, $options: "i" } },
        { "customer.phone": { $regex: search, $options: "i" } },
        { "shippingAddress.emirate": { $regex: search, $options: "i" } },
        { "items.productName": { $regex: search, $options: "i" } },
      ];
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    console.error("Export orders error:", err);
    res.status(500).json({ message: "Failed to export orders." });
  }
};

// PATCH /api/orders/admin/:id - Update order status, courier tracking & timeline
export const updateAdminOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, courier, trackingNumber, trackingUrl } = req.body;

    const validStatuses = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const previousStatus = order.status;

    // Prevent moving delivered, refunded, or cancelled orders back to earlier delivery stages
    if (previousStatus === "Delivered" && status && status !== "Delivered") {
      return res.status(400).json({
        message: "This order is already delivered. Delivery status cannot be changed or reverted.",
      });
    }

    if (previousStatus === "Refunded" && status && status !== "Refunded") {
      return res.status(400).json({
        message: "This order is already refunded. Status cannot be reverted to earlier delivery stages.",
      });
    }

    if (previousStatus === "Cancelled" && status && status !== "Cancelled" && status !== "Refunded") {
      return res.status(400).json({
        message: "This order is cancelled and items restocked. It cannot be moved back to active delivery.",
      });
    }

    // If status changes to Cancelled, return reserved stock back to products
    if (status === "Cancelled" && previousStatus !== "Cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { quantity: item.quantity },
        });
      }
    }

    // Update tracking info
    if (courier !== undefined) order.tracking.courier = courier;
    if (trackingNumber !== undefined) order.tracking.trackingNumber = trackingNumber;
    if (trackingUrl !== undefined) order.tracking.trackingUrl = trackingUrl;

    let statusChanged = false;
    if (status && status !== previousStatus) {
      order.status = status;
      order.statusTimeline.push({
        status,
        timestamp: new Date(),
        note: note || `Order updated to ${status} by Administrator.`,
      });
      statusChanged = true;
    } else if (note) {
      order.statusTimeline.push({
        status: order.status,
        timestamp: new Date(),
        note,
      });
    }

    await order.save();

    // Broadcast instant real-time order update to customer and admin panels
    broadcastOrderUpdate(order);

    // Trigger email notification to customer ONLY ONCE per milestone status
    // Exclude 'Processing' per requirements, never send for 'Refunded', and never duplicate
    const allowedNotificationStatuses = ["Shipped", "Delivered", "Cancelled"];
    if (
      statusChanged &&
      allowedNotificationStatuses.includes(status) &&
      status !== "Processing" &&
      order.status !== "Refunded" &&
      !order.notificationsSent?.includes(status)
    ) {
      if (!order.notificationsSent) order.notificationsSent = [];
      order.notificationsSent.push(status);
      await order.save();
      sendCustomerStatusUpdate(order, previousStatus).catch((e) => console.error(e));
    }

    res.json({
      success: true,
      message: `Order ${order.orderNumber} successfully updated.`,
      order,
    });
  } catch (err) {
    console.error("Admin order update error:", err);
    res.status(500).json({ message: "Failed to update order." });
  }
};

// POST /api/orders/:id/cancel-request - Customer requests order cancellation (Allowed only if NOT dispatched)
export const requestOrderCancellation = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: "Please provide a reason for the cancellation request." });
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { orderNumber: id };

    const order = await Order.findOne(query);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Verify ownership
    if (order.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized to modify this order." });
    }

    // Dispatched check: If already Shipped or Delivered, cancellation is prohibited
    if (order.status === "Shipped" || order.status === "Delivered") {
      return res.status(400).json({
        message: "This order has already been dispatched with the courier and cannot be cancelled online. Please contact our support team.",
      });
    }

    if (order.status === "Cancelled" || order.status === "Refunded") {
      return res.status(400).json({ message: "This order has already been cancelled or refunded." });
    }

    if (order.cancellation?.status === "Approved") {
      return res.status(400).json({ message: "A cancellation request for this order has already been approved." });
    }

    if (order.cancellation?.requested && order.cancellation?.status === "Pending") {
      return res.status(400).json({
        message: "A cancellation request for this order is already pending review by our team.",
      });
    }

    // Record cancellation request
    order.cancellation = {
      requested: true,
      reason: reason.trim(),
      requestedAt: new Date(),
      status: "Pending",
      adminNote: "",
    };

    order.statusTimeline.push({
      status: order.status,
      timestamp: new Date(),
      note: `Cancellation requested by customer. Reason: ${reason.trim()}`,
    });

    await order.save();

    // Broadcast cancellation request to admin & customer panels
    broadcastOrderUpdate(order);

    // Trigger instant email alert to admin team
    sendAdminCancellationRequest(order, reason.trim()).catch((e) => console.error(e));

    res.json({
      success: true,
      message: `Cancellation request submitted for ${order.orderNumber}. Our team will review and notify you by email.`,
      order,
    });
  } catch (err) {
    console.error("Cancellation request error:", err);
    res.status(500).json({ message: "Failed to submit cancellation request." });
  }
};

// PATCH /api/orders/admin/:id/cancellation - Admin approves or rejects cancellation
export const handleAdminCancellation = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, adminNote } = req.body; // action: "approve" | "reject"

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ message: "Invalid action. Must be 'approve' or 'reject'." });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    if (action === "approve") {
      // If order was not yet cancelled, restore product stock
      if (order.status !== "Cancelled") {
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.productId, {
            $inc: { quantity: item.quantity },
          });
        }
      }

      order.status = "Cancelled";
      order.cancellation.status = "Approved";
      order.cancellation.requested = false; // Closed and resolved
      order.cancellation.adminNote = adminNote || "Cancellation request approved by administrator.";
      order.cancellation.resolvedAt = new Date();

      order.statusTimeline.push({
        status: "Cancelled",
        timestamp: new Date(),
        note: `Cancellation approved. Items restocked. Note: ${adminNote || "Approved."}`,
      });

      await order.save();

      // Broadcast approved cancellation
      broadcastOrderUpdate(order);

      // Trigger email to customer informing them cancellation is approved
      sendCustomerCancellationApproved(order, adminNote).catch((e) => console.error(e));

      return res.json({
        success: true,
        message: `Order ${order.orderNumber} cancellation approved and items restocked. Confirmation email sent to customer.`,
        order,
      });
    } else {
      // Action === "reject"
      order.cancellation.status = "Rejected";
      order.cancellation.requested = false; // Closed and resolved
      order.cancellation.adminNote = adminNote || "Cancellation request could not be approved.";
      order.cancellation.resolvedAt = new Date();

      order.statusTimeline.push({
        status: order.status,
        timestamp: new Date(),
        note: `Cancellation rejected by admin. Reason: ${adminNote || "Order is in progress."}`,
      });

      await order.save();

      // Broadcast rejected cancellation
      broadcastOrderUpdate(order);

      // Trigger email to customer
      sendCustomerCancellationRejected(order, adminNote).catch((e) => console.error(e));

      return res.json({
        success: true,
        message: `Order ${order.orderNumber} cancellation rejected. Notification email sent to customer.`,
        order,
      });
    }
  } catch (err) {
    console.error("Admin cancellation handler error:", err);
    res.status(500).json({ message: "Failed to process cancellation resolution." });
  }
};

// DELETE /api/orders/admin/:id - Admin permanently deletes an order
export const deleteAdminOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { restoreStock = "true" } = req.query;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // If order was not yet cancelled and restoreStock is true, return inventory to products
    if (restoreStock === "true" && order.status !== "Cancelled" && order.status !== "Delivered") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { quantity: item.quantity },
        });
      }
    }

    await Order.findByIdAndDelete(id);

    // Broadcast order deletion to all connected clients
    broadcastOrderDelete({ id, orderNumber: order.orderNumber });

    res.json({
      success: true,
      message: `Order ${order.orderNumber} permanently deleted.`,
    });
  } catch (err) {
    console.error("Delete order error:", err);
    res.status(500).json({ message: "Failed to delete order." });
  }
};

// PATCH /api/orders/admin/:id/refund - Admin processes refund & emails customer
export const processAdminRefund = async (req, res) => {
  try {
    const { id } = req.params;
    const { refundAmount, transactionId, adminNote } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    const amountToRefund = refundAmount !== undefined && refundAmount !== "" 
      ? parseFloat(refundAmount) 
      : order.pricing?.grandTotal || 0;

    order.status = "Refunded";
    order.payment.status = "Refunded";
    if (order.cancellation) {
      order.cancellation.status = "Approved";
      order.cancellation.requested = false;
      order.cancellation.resolvedAt = new Date();
    }
    order.payment.refund = {
      amount: amountToRefund,
      refundedAt: new Date(),
      transactionId: transactionId || `RFND-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      adminNote: adminNote || "Amount refunded to customer card.",
    };

    order.statusTimeline.push({
      status: "Refunded",
      timestamp: new Date(),
      note: `Amount Refunded: AED ${amountToRefund.toFixed(2)}. ${adminNote ? `Note: ${adminNote}` : ""}`,
    });

    await order.save();

    // Broadcast refund status update to customer and admin panels
    broadcastOrderUpdate(order);

    // Trigger branded refund confirmation email to customer
    sendCustomerRefundConfirmation(order, order.payment.refund).catch((e) =>
      console.error("Refund email error:", e)
    );

    res.json({
      success: true,
      message: `Order ${order.orderNumber} status changed to Refunded. Confirmation email sent to customer.`,
      order,
    });
  } catch (err) {
    console.error("Process admin refund error:", err);
    res.status(500).json({ message: "Failed to process refund." });
  }
};

// Legacy compatibility
export const updateOrderStatus = updateAdminOrder;
