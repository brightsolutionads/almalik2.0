import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, required: true },
    image: { type: String },
    brand: { type: String },
    model: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    total: { type: Number, required: true },
  },
  { _id: true }
);

const statusTimelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Placed", "Processing", "Shipped", "Delivered", "Cancelled", "Refunded"],
      required: true,
    },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

const cancellationSchema = new mongoose.Schema(
  {
    requested: { type: Boolean, default: false },
    reason: { type: String, default: "" },
    requestedAt: { type: Date },
    status: {
      type: String,
      enum: ["None", "Pending", "Approved", "Rejected"],
      default: "None",
    },
    adminNote: { type: String, default: "" },
    resolvedAt: { type: Date },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customer: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    items: [orderItemSchema],
    shippingAddress: {
      label: { type: String, default: "Home" },
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      emirate: {
        type: String,
        required: true,
        enum: [
          "Abu Dhabi",
          "Dubai",
          "Sharjah",
          "Ajman",
          "Umm Al Quwain",
          "Ras Al Khaimah",
          "Fujairah",
        ],
      },
      area: { type: String, required: true },
      buildingName: { type: String },
      flatNo: { type: String },
      landmark: { type: String },
    },
    pricing: {
      subtotal: { type: Number, required: true },
      shippingFee: { type: Number, required: true, default: 0 },
      vat: { type: Number, required: true, default: 0 },
      grandTotal: { type: Number, required: true },
    },
    payment: {
      method: { type: String, default: "card" }, // "card"
      status: {
        type: String,
        enum: ["Paid", "Pending", "Failed", "Refunded"],
        default: "Paid",
      },
      transactionId: { type: String },
      isTrialBypass: { type: Boolean, default: true },
      refund: {
        amount: { type: Number, default: 0 },
        refundedAt: { type: Date },
        transactionId: { type: String, default: "" },
        adminNote: { type: String, default: "" },
      },
    },
    status: {
      type: String,
      enum: ["Placed", "Processing", "Shipped", "Delivered", "Cancelled", "Refunded"],
      default: "Placed",
      index: true,
    },
    tracking: {
      courier: { type: String, default: "" }, // e.g. Aramex, Fetchr, DHL, Al Malik Fleet
      trackingNumber: { type: String, default: "" },
      trackingUrl: { type: String, default: "" },
    },
    cancellation: {
      type: cancellationSchema,
      default: () => ({ requested: false, status: "None" }),
    },
    statusTimeline: [statusTimelineSchema],
    notificationsSent: { type: [String], default: [] },
    deliveryNotes: { type: String, default: "" },
    estimatedDelivery: { type: Date },
  },
  { timestamps: true }
);

// Helper to generate sequential order number starting from AM0001
export const generateNextOrderNumber = async () => {
  const OrderModel = mongoose.models.Order || mongoose.model("Order", orderSchema);

  // Search for the latest order starting with AM followed by numbers
  const latestOrder = await OrderModel.findOne(
    { orderNumber: { $regex: "^AM\\d+$" } },
    { orderNumber: 1 },
    { sort: { orderNumber: -1, createdAt: -1 } }
  );

  let nextNum = 1;
  if (latestOrder && latestOrder.orderNumber) {
    const numPart = latestOrder.orderNumber.replace("AM", "");
    const parsed = parseInt(numPart, 10);
    if (!isNaN(parsed)) {
      nextNum = parsed + 1;
    }
  }

  // Ensure 4 digits padding e.g. AM0001, AM0002, ..., AM1000
  let candidate = `AM${String(nextNum).padStart(4, "0")}`;
  while (await OrderModel.exists({ orderNumber: candidate })) {
    nextNum++;
    candidate = `AM${String(nextNum).padStart(4, "0")}`;
  }

  return candidate;
};

// Legacy compatibility
export const generateOrderNumber = generateNextOrderNumber;

export default mongoose.model("Order", orderSchema);
