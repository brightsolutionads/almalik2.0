import mongoose from "mongoose";

const defaultHeroSlides = [
  {
    badge: "Trusted Since 1973",
    heading: "Quality Products. Trusted Service.",
    description: "Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs.",
    primaryLabel: "Explore Products",
    primaryLink: "/products",
    secondaryLabel: "Contact Us",
    secondaryLink: "/contact",
    desktop: "",
    mobile: "",
  },
  {
    badge: "Wholesale & Bulk Supply",
    heading: "Everything You Need, All in One Place",
    description: "Reliable stationery solutions and bulk supplies for businesses, schools, retailers, and organizations across the UAE.",
    primaryLabel: "Shop Now",
    primaryLink: "/products",
    secondaryLabel: "Get a Quote",
    secondaryLink: "/contact",
    desktop: "",
    mobile: "",
  },
  {
    badge: "Serving Businesses Across the UAE",
    heading: "Your Trusted Partner for Quality Supplies",
    description: "From everyday essentials to bulk requirements, we deliver quality products with dependable service you can count on.",
    primaryLabel: "Browse Products",
    primaryLink: "/products",
    secondaryLabel: "Contact Us",
    secondaryLink: "/contact",
    desktop: "",
    mobile: "",
  },
];

const heroSlideSchema = new mongoose.Schema(
  {
    badge: { type: String, default: "" },
    heading: { type: String, default: "" },
    description: { type: String, default: "" },
    primaryLabel: { type: String, default: "" },
    primaryLink: { type: String, default: "" },
    secondaryLabel: { type: String, default: "" },
    secondaryLink: { type: String, default: "" },
    desktop: { type: String, default: "" },
    mobile: { type: String, default: "" },
  },
  { _id: false }
);

const defaultShippingRates = {
  Dubai: 15,
  "Abu Dhabi": 25,
  Sharjah: 20,
  Ajman: 20,
  "Ras Al Khaimah": 30,
  "Umm Al Quwain": 30,
  Fujairah: 35,
};

const shippingSchema = new mongoose.Schema(
  {
    freeDeliveryEnabled: { type: Boolean, default: true },
    freeDeliveryThreshold: { type: Number, default: 200 },
    rates: {
      type: Map,
      of: Number,
      default: defaultShippingRates,
    },
    estimatedDeliveryText: { type: String, default: "1 – 3 business days across UAE" },
    vatRate: { type: Number, default: 0.05 },
  },
  { _id: false }
);

const smtpSchema = new mongoose.Schema(
  {
    host: { type: String, default: "smtp.gmail.com" },
    port: { type: Number, default: 587 },
    secure: { type: Boolean, default: false },
    user: { type: String, default: "" },
    pass: { type: String, default: "" },
    fromName: { type: String, default: "Al Malik Group" },
    fromEmail: { type: String, default: "" },
  },
  { _id: false }
);

const siteConfigSchema = new mongoose.Schema(
  {
    phone: { type: String, default: "+971 50 754 5834" },
    whatsapp: { type: String, default: "971507545834" },
    email: { type: String, default: "almalikgroup@gmail.com" },
    supportEmail: { type: String, default: "support@almalik.ae" },
    address: { type: String, default: "Al Malik General Enterprises, Deira, Dubai, United Arab Emirates" },
    workingHours: { type: String, default: "Mon - Sat: 9:00 AM - 8:00 PM" },
    branch1Name: { type: String, default: "Head Office (Branch - 1)" },
    branch2Name: { type: String, default: "Branch - 2 (Al Malik Establishment)" },
    branch2Phone: { type: String, default: "04-2714141 (8 Lines)" },
    branch2Whatsapp: { type: String, default: "971507545834" },
    branch2Email: { type: String, default: "amest@emirates.net.ae" },
    branch2Address: { type: String, default: "Al Muteena Street, Opposite Marco Polo Hotel, Dubai – UAE" },
    floatingCallNumber: { type: String, default: "+971 50 754 5834" },
    whatsappWidgetNumber: { type: String, default: "971507545834" },
    whatsappWidgetMsg: { 
      type: String, 
      default: "Hello! I'm reaching out from Al Malik Groups website regarding your products and services." 
    },
    heroSlides: {
      type: [heroSlideSchema],
      default: defaultHeroSlides,
    },
    shipping: {
      type: shippingSchema,
      default: () => ({
        freeDeliveryEnabled: true,
        freeDeliveryThreshold: 200,
        rates: defaultShippingRates,
        estimatedDeliveryText: "1 – 3 business days across UAE",
        vatRate: 0.05,
      }),
    },
    smtp: {
      type: smtpSchema,
      default: () => ({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        user: "",
        pass: "",
        fromName: "Al Malik Group",
        fromEmail: "",
      }),
    },
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    footerBio: { 
      type: String, 
      default: "Al Malik Groups is a leading provider of quality office supplies, stationery, and technology solutions across all 7 Emirates in the UAE." 
    },
  },
  { timestamps: true }
);

export default mongoose.model("SiteConfig", siteConfigSchema);
