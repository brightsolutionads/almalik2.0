import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaPhoneAlt,
  FaWhatsapp,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaSave,
  FaBuilding,
  FaStore,
  FaInfoCircle,
  FaImages,
  FaComments,
  FaMapMarkedAlt,
  FaTag,
  FaHeading,
  FaAlignLeft,
  FaPlus,
  FaTrash,
  FaDesktop,
  FaMobileAlt,
  FaUpload,
  FaUndo,
  FaEye,
  FaEyeSlash,
  FaServer,
  FaPaperPlane,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { handleAuthError } from "../../utils/authHandler";

const DEFAULT_HERO_SLIDES = [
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

export default function SiteConfigPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const { refreshConfig } = useSiteConfig();

  // Sub-division active tab: 'branches' | 'floating' | 'hero' | 'smtp'
  const [activeTab, setActiveTab] = useState("branches");

  const [form, setForm] = useState({
    phone: "",
    whatsapp: "",
    email: "",
    supportEmail: "",
    address: "",
    workingHours: "",
    branch1Name: "",
    branch2Name: "",
    branch2Phone: "",
    branch2Whatsapp: "",
    branch2Email: "",
    branch2Address: "",
    floatingCallNumber: "",
    whatsappWidgetNumber: "",
    whatsappWidgetMsg: "",
    footerBio: "",
    heroSlides: DEFAULT_HERO_SLIDES,
    smtp: {
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      user: "",
      pass: "",
      fromName: "Al Malik Group",
      fromEmail: "",
    },
  });

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [testEmailRecipient, setTestEmailRecipient] = useState("");

  useEffect(() => {
    const fetchCurrentConfig = async () => {
      try {
        setLoading(true);
        const [configRes, secRes] = await Promise.all([
          fetch(token ? "/api/site-config/admin" : "/api/site-config", {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }),
          fetch("/api/section?limit=10"),
        ]);

        if (configRes.ok) {
          const data = await configRes.json();
          setForm({
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            email: data.email || "",
            supportEmail: data.supportEmail || "",
            address: data.address || "",
            workingHours: data.workingHours || "",
            branch1Name: data.branch1Name || "Head Office (Branch - 1)",
            branch2Name: data.branch2Name || "Branch - 2 (Al Malik Establishment)",
            branch2Phone: data.branch2Phone || "",
            branch2Whatsapp: data.branch2Whatsapp || "",
            branch2Email: data.branch2Email || "",
            branch2Address: data.branch2Address || "",
            floatingCallNumber: data.floatingCallNumber || data.phone || "+971 50 754 5834",
            whatsappWidgetNumber: data.whatsappWidgetNumber || data.whatsapp || "971507545834",
            whatsappWidgetMsg: data.whatsappWidgetMsg || "Hello! I'm reaching out from Al Malik Groups website regarding your products and services.",
            footerBio: data.footerBio || "",
            heroSlides: (data.heroSlides && data.heroSlides.length > 0) ? data.heroSlides : DEFAULT_HERO_SLIDES,
            smtp: {
              host: data.smtp?.host || "smtp.gmail.com",
              port: data.smtp?.port || 587,
              secure: data.smtp?.secure || false,
              user: data.smtp?.user || "",
              pass: data.smtp?.pass || "",
              fromName: data.smtp?.fromName || "Al Malik Group",
              fromEmail: data.smtp?.fromEmail || "",
            },
          });
        }

        if (secRes.ok) {
          const secData = await secRes.json();
          setSections(secData.data || []);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load current configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentConfig();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSmtpChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      smtp: {
        ...prev.smtp,
        [field]: value,
      },
    }));
  };

  const handleTestSmtp = async () => {
    try {
      setTestingSmtp(true);
      const res = await fetch("/api/site-config/test-smtp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form.smtp,
          toEmail: testEmailRecipient || form.smtp.user || form.email,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "SMTP test failed");
      toast.success(data.message || "Test email sent successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to test SMTP connection");
    } finally {
      setTestingSmtp(false);
    }
  };

  // Hero Slide management
  const currentSlide = form.heroSlides[activeSlideIndex] || form.heroSlides[0] || {};

  const handleSlideChange = (field, value) => {
    setForm((prev) => {
      const updatedSlides = [...prev.heroSlides];
      updatedSlides[activeSlideIndex] = {
        ...updatedSlides[activeSlideIndex],
        [field]: value,
      };
      return { ...prev, heroSlides: updatedSlides };
    });
  };

  const handleAddSlide = () => {
    if (form.heroSlides.length >= 6) {
      toast.error("Maximum 6 hero slides allowed");
      return;
    }
    const newSlide = {
      badge: "Special Offer / New Collection",
      heading: "New Stationery & Supplies",
      description: "Explore our latest collection of premium office and school essentials.",
      primaryLabel: "Explore Products",
      primaryLink: "/products",
      secondaryLabel: "Contact Us",
      secondaryLink: "/contact",
      desktop: "",
      mobile: "",
    };
    setForm((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, newSlide],
    }));
    setActiveSlideIndex(form.heroSlides.length);
    toast.success("New hero slide added!");
  };

  const handleDeleteSlide = (indexToDelete) => {
    if (form.heroSlides.length <= 1) {
      toast.error("You must keep at least 1 hero banner slide");
      return;
    }
    setForm((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, idx) => idx !== indexToDelete),
    }));
    if (activeSlideIndex >= indexToDelete) {
      setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
    }
    toast.success("Slide removed");
  };

  const handleResetHeroSlides = () => {
    if (window.confirm("Reset all hero banner slides back to factory defaults?")) {
      setForm((prev) => ({ ...prev, heroSlides: DEFAULT_HERO_SLIDES }));
      setActiveSlideIndex(0);
      toast.success("Hero banners reset to defaults");
    }
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploadingImage(true);
      const res = await fetch("/api/site-config/upload-banner", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to upload banner image");

      const data = await res.json();
      handleSlideChange(type, data.imageUrl);
      toast.success(`${type === "desktop" ? "Desktop" : "Mobile"} banner uploaded!`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Upload failed");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to update site configuration");

      await refreshConfig();
      toast.success("Site configuration & banners updated globally!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="container m-auto space-y-6">

          {/* Header Bar with Action Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight ps-2 border-l-[6px] border-[#364f85]">
                Site Configuration
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Manage branch addresses, floating support buttons, and home page hero banners.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2b3f6c] text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer shrink-0"
            >
              <FaSave />
              {saving ? "Saving Changes..." : "Save All Configuration"}
            </button>
          </div>

          {/* ── Sub-Division Navigation Tabs ── */}
          <div className="flex flex-wrap items-center gap-2.5 bg-white p-2.5 rounded-2xl border border-gray-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("branches")}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "branches"
                  ? "bg-[#364f85] text-white shadow-md shadow-blue-900/20"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <FaMapMarkedAlt className="text-base" />
              <span>1. Contacts & Branches</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("floating")}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "floating"
                  ? "bg-[#364f85] text-white shadow-md shadow-blue-900/20"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <FaComments className="text-base text-emerald-400" />
              <span>2. Floating Support Widget</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("hero")}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "hero"
                  ? "bg-[#364f85] text-white shadow-md shadow-blue-900/20"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <FaImages className="text-base text-sky-400" />
              <span>3. Home Hero Banners</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-current font-extrabold">
                {form.heroSlides.length} Slides
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("smtp")}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                activeTab === "smtp"
                  ? "bg-[#364f85] text-white shadow-md shadow-blue-900/20"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              <FaServer className="text-base text-amber-500" />
              <span>4. SMTP Mail Server</span>
            </button>
          </div>

          

          {loading ? (
            <div className="py-24 text-center text-gray-400 font-medium">Loading configuration...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* ============================================================== */}
              {/* ── SUB-DIVISION 1: CONTACTS & BRANCHES ─────────────────────── */}
              {/* ============================================================== */}
              {activeTab === "branches" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  
                  {/* Left Column: Branch 1 */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between space-y-5">
                    <div>
                      <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#364f85] flex items-center justify-center text-base">
                            <FaBuilding />
                          </div>
                          <div>
                            <h2 className="text-base font-black text-gray-900">Head Office (Branch 1)</h2>
                            <p className="text-xs text-gray-400">Primary phone, WhatsApp & showroom address</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#364f85] border border-blue-100">
                          Primary
                        </span>
                      </div>

                      <div className="space-y-4">
                        {/* Branch 1 Title */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaBuilding className="text-xs text-[#364f85] shrink-0" />
                            <span>Branch 1 Heading / Title</span>
                          </label>
                          <input
                            type="text"
                            name="branch1Name"
                            value={form.branch1Name}
                            onChange={handleChange}
                            placeholder="e.g. Head Office (Branch - 1)"
                            className="saas-input"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Phone */}
                          <div>
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                              <FaPhoneAlt className="text-xs text-[#364f85] shrink-0" />
                              <span>Call Phone Number</span>
                            </label>
                            <input
                              type="text"
                              name="phone"
                              value={form.phone}
                              onChange={handleChange}
                              placeholder="+971 50 754 5834"
                              className="saas-input"
                              required
                            />
                          </div>

                          {/* WhatsApp */}
                          <div>
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                              <FaWhatsapp className="text-xs text-emerald-600 shrink-0" />
                              <span>WhatsApp Direct</span>
                            </label>
                            <input
                              type="text"
                              name="whatsapp"
                              value={form.whatsapp}
                              onChange={handleChange}
                              placeholder="971507545834"
                              className="saas-input"
                              required
                            />
                          </div>
                        </div>

                        {/* Email */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaEnvelope className="text-xs text-indigo-600 shrink-0" />
                            <span>Official Email Address</span>
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="almalikgroup@gmail.com"
                            className="saas-input"
                            required
                          />
                        </div>

                        {/* Support Email */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaEnvelope className="text-xs text-sky-600 shrink-0" />
                            <span>Customer Support Email</span>
                          </label>
                          <input
                            type="email"
                            name="supportEmail"
                            value={form.supportEmail}
                            onChange={handleChange}
                            placeholder="support@almalik.ae"
                            className="saas-input"
                          />
                          <p className="text-[11px] text-gray-400 mt-1">Used for customer care inquiries, invoices, and help desk.</p>
                        </div>

                        {/* Address */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaMapMarkerAlt className="text-xs text-purple-600 shrink-0" />
                            <span>Head Office Location / Address</span>
                          </label>
                          <textarea
                            name="address"
                            rows={2}
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Al Malik General Enterprises, Deira, Dubai, United Arab Emirates"
                            className="saas-input w-full"
                            required
                          />
                        </div>

                        {/* Working Hours */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaClock className="text-xs text-amber-600 shrink-0" />
                            <span>Operating Hours / Timings</span>
                          </label>
                          <input
                            type="text"
                            name="workingHours"
                            value={form.workingHours}
                            onChange={handleChange}
                            placeholder="Mon - Sat: 9:00 AM - 8:00 PM"
                            className="saas-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Branch 2 */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col justify-between space-y-5">
                    <div>
                      <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-base">
                            <FaStore />
                          </div>
                          <div>
                            <h2 className="text-base font-black text-gray-900">Branch 2 (Establishment)</h2>
                            <p className="text-xs text-gray-400">Secondary store & showroom contact details</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
                          Branch 2
                        </span>
                      </div>

                      <div className="space-y-4">
                        {/* Branch 2 Title */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaStore className="text-xs text-teal-600 shrink-0" />
                            <span>Branch 2 Heading / Title</span>
                          </label>
                          <input
                            type="text"
                            name="branch2Name"
                            value={form.branch2Name}
                            onChange={handleChange}
                            placeholder="e.g. Branch - 2 (Al Malik Establishment)"
                            className="saas-input"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Branch 2 Phone */}
                          <div>
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                              <FaPhoneAlt className="text-xs text-[#364f85] shrink-0" />
                              <span>Branch 2 Phone</span>
                            </label>
                            <input
                              type="text"
                              name="branch2Phone"
                              value={form.branch2Phone}
                              onChange={handleChange}
                              placeholder="04-2714141"
                              className="saas-input"
                            />
                          </div>

                          {/* Branch 2 WhatsApp */}
                          <div>
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                              <FaWhatsapp className="text-xs text-emerald-600 shrink-0" />
                              <span>Branch 2 WhatsApp</span>
                            </label>
                            <input
                              type="text"
                              name="branch2Whatsapp"
                              value={form.branch2Whatsapp}
                              onChange={handleChange}
                              placeholder="971507545834"
                              className="saas-input"
                            />
                          </div>
                        </div>

                        {/* Branch 2 Email */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaEnvelope className="text-xs text-indigo-600 shrink-0" />
                            <span>Branch 2 Email Address</span>
                          </label>
                          <input
                            type="email"
                            name="branch2Email"
                            value={form.branch2Email}
                            onChange={handleChange}
                            placeholder="amest@emirates.net.ae"
                            className="saas-input"
                          />
                        </div>

                        {/* Branch 2 Address */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaMapMarkerAlt className="text-xs text-teal-600 shrink-0" />
                            <span>Branch 2 Location / Address</span>
                          </label>
                          <textarea
                            name="branch2Address"
                            rows={2}
                            value={form.branch2Address}
                            onChange={handleChange}
                            placeholder="Al Muteena Street, Opposite Marco Polo Hotel, Dubai – UAE"
                            className="saas-input w-full"
                          />
                        </div>

                        {/* Footer Bio */}
                        <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                            <FaInfoCircle className="text-xs text-blue-600 shrink-0" />
                            <span>Footer Brand Bio / Description</span>
                          </label>
                          <textarea
                            name="footerBio"
                            rows={2}
                            value={form.footerBio}
                            onChange={handleChange}
                            placeholder="Brief brand intro shown in the footer..."
                            className="saas-input w-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ============================================================== */}
              {/* ── SUB-DIVISION 2: FLOATING SUPPORT WIDGET ─────────────────── */}
              {/* ============================================================== */}
              {activeTab === "floating" && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
                        <FaComments />
                      </div>
                      <div>
                        <h2 className="text-base font-black text-gray-900">
                          Floating Support Widget & Call / WhatsApp Configuration
                        </h2>
                        <p className="text-xs text-gray-400">
                          Controls the floating popup on the bottom-right corner of the site (Call Now and WhatsApp actions)
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                      Live Widget
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Floating Widget Call Phone Number */}
                    <div>
                      <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                        <FaPhoneAlt className="text-xs text-[#364f85] shrink-0" />
                        <span>Floating Widget Call Phone Number</span>
                      </label>
                      <input
                        type="text"
                        name="floatingCallNumber"
                        value={form.floatingCallNumber}
                        onChange={handleChange}
                        placeholder="e.g. +971 50 754 5834"
                        className="saas-input"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Phone number dialed when a customer clicks the "CALL NOW" button in the popup widget.
                      </p>
                    </div>

                    {/* Floating Widget WhatsApp Number */}
                    <div>
                      <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                        <FaWhatsapp className="text-xs text-emerald-600 shrink-0" />
                        <span>Floating Widget WhatsApp Number</span>
                      </label>
                      <input
                        type="text"
                        name="whatsappWidgetNumber"
                        value={form.whatsappWidgetNumber}
                        onChange={handleChange}
                        placeholder="e.g. 971507545834"
                        className="saas-input"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Digits only with country code (e.g. 971507545834). Defaults to Branch 1 WhatsApp if left blank.
                      </p>
                    </div>

                    {/* Pre-filled Message */}
                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                        <FaWhatsapp className="text-xs text-emerald-600 shrink-0" />
                        <span>Floating Widget Pre-filled WhatsApp Message</span>
                      </label>
                      <textarea
                        name="whatsappWidgetMsg"
                        rows={2}
                        value={form.whatsappWidgetMsg}
                        onChange={handleChange}
                        placeholder="e.g. Hello! I'm reaching out from Al Malik Groups website regarding your products and services."
                        className="saas-input w-full"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        This message automatically populates in WhatsApp chat input when a visitor clicks WhatsApp in the floating widget.
                      </p>
                    </div>

                    {/* Quick WhatsApp URL preview */}
                    <div className="md:col-span-2">
                      <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                        <FaInfoCircle className="text-xs text-blue-600 shrink-0" />
                        <span>Generated WhatsApp Link (Live Preview)</span>
                      </label>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700 break-all select-all">
                        {`https://wa.me/${(form.whatsappWidgetNumber || form.whatsapp || "971507545834").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(form.whatsappWidgetMsg || "Hello! I'm reaching out from Al Malik Groups website regarding your products and services.")}`}
                      </div>
                      <p className="text-[11px] text-emerald-600 font-medium mt-1">
                        Opens directly in WhatsApp web/app when customer clicks the WhatsApp button.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================================================== */}
              {/* ── SUB-DIVISION 3: HOME HERO BANNERS ───────────────────────── */}
              {/* ============================================================== */}
              {activeTab === "hero" && (
                <div className="space-y-6">

                  {/* Slide Selector Tabs Bar */}
                  <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm overflow-x-auto scrollbar-hide">
                    <div className="flex items-center gap-2">
                      {form.heroSlides.map((slide, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                            activeSlideIndex === idx
                              ? "bg-[#364f85] text-white shadow-md shadow-blue-900/20"
                              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                          }`}
                        >
                          <FaImages className="text-xs" />
                          <span>Slide {idx + 1}</span>
                          {slide.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 text-current max-w-[100px] truncate">
                              {slide.badge}
                            </span>
                          )}
                        </button>
                      ))}

                      {form.heroSlides.length < 6 && (
                        <button
                          type="button"
                          onClick={handleAddSlide}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-gray-300 hover:border-[#364f85] text-gray-600 hover:text-[#364f85] text-xs font-bold transition cursor-pointer"
                        >
                          <FaPlus className="text-[10px]" />
                          <span>Add Slide</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetHeroSlides}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-bold transition cursor-pointer"
                        title="Reset slides to factory defaults"
                      >
                        <FaUndo className="text-[10px]" />
                        <span>Defaults</span>
                      </button>

                      {form.heroSlides.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(activeSlideIndex)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold transition cursor-pointer"
                        >
                          <FaTrash className="text-[10px]" />
                          <span>Delete Slide {activeSlideIndex + 1}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 2-Column Layout: Form on Left, Live Interactive Preview on Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                    {/* ── LEFT: Slide Fields (7 Columns) ── */}
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
                      
                      <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#364f85] flex items-center justify-center text-sm font-black">
                            #{activeSlideIndex + 1}
                          </div>
                          <h2 className="text-base font-black text-gray-900">
                            Slide {activeSlideIndex + 1} Settings
                          </h2>
                        </div>
                        <span className="text-xs text-gray-400 font-medium">
                          All fields update live in the preview
                        </span>
                      </div>

                      {/* 1. Badge Pill Text */}
                      <div>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                          <FaTag className="text-xs text-[#364f85] shrink-0" />
                          <span>Badge Pill Text</span>
                        </label>
                        <input
                          type="text"
                          value={currentSlide.badge || ""}
                          onChange={(e) => handleSlideChange("badge", e.target.value)}
                          placeholder="e.g. Trusted Since 1973 or Wholesale & Bulk Supply"
                          className="saas-input"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Appears in the glowing pill badge above the main headline.
                        </p>
                      </div>

                      {/* 2. Main Heading */}
                      <div>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                          <FaHeading className="text-xs text-[#364f85] shrink-0" />
                          <span>Main Headline / Heading</span>
                        </label>
                        <input
                          type="text"
                          value={currentSlide.heading || ""}
                          onChange={(e) => handleSlideChange("heading", e.target.value)}
                          placeholder="e.g. Quality Products. Trusted Service."
                          className="saas-input"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          The high-impact headline displayed in bold uppercase font.
                        </p>
                      </div>

                      {/* 3. Sub Description */}
                      <div>
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">
                          <FaAlignLeft className="text-xs text-indigo-600 shrink-0" />
                          <span>Sub Description Text</span>
                        </label>
                        <textarea
                          rows={3}
                          value={currentSlide.description || ""}
                          onChange={(e) => handleSlideChange("description", e.target.value)}
                          placeholder="e.g. Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs."
                          className="saas-input w-full"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Clear explanatory sub-description displayed under the headline.
                        </p>
                      </div>

                      {/* 4. Primary Button Settings */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-[#364f85]">
                            Primary Button (Filled Brand Style)
                          </span>
                          <span className="text-[10px] bg-blue-100 text-[#364f85] px-2 py-0.5 rounded-full font-bold">
                            Main Action
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1">
                              Button Text (Label)
                            </label>
                            <input
                              type="text"
                              value={currentSlide.primaryLabel || ""}
                              onChange={(e) => handleSlideChange("primaryLabel", e.target.value)}
                              placeholder="e.g. Explore Products"
                              className="saas-input bg-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1">
                              Navigate URL (Link)
                            </label>
                            <input
                              type="text"
                              value={currentSlide.primaryLink || ""}
                              onChange={(e) => handleSlideChange("primaryLink", e.target.value)}
                              placeholder="e.g. /products or /section/..."
                              className="saas-input bg-white"
                            />
                          </div>
                        </div>

                        {/* Section quick presets */}
                        {sections.length > 0 && (
                          <div className="pt-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                              Quick Presets:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSlideChange("primaryLink", "/products")}
                                className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:text-[#364f85] cursor-pointer"
                              >
                                All Products
                              </button>
                              {sections.slice(0, 4).map((sec) => (
                                <button
                                  key={sec._id}
                                  type="button"
                                  onClick={() => handleSlideChange("primaryLink", `/section/${sec.name}?id=${sec._id}`)}
                                  className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:text-[#364f85] cursor-pointer"
                                >
                                  {sec.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 5. Secondary Button Settings */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                            Secondary Button (Outlined Glass Style)
                          </span>
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                            Secondary Action
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1">
                              Button Text (Label)
                            </label>
                            <input
                              type="text"
                              value={currentSlide.secondaryLabel || ""}
                              onChange={(e) => handleSlideChange("secondaryLabel", e.target.value)}
                              placeholder="e.g. Contact Us or Get a Quote"
                              className="saas-input bg-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1">
                              Navigate URL (Link)
                            </label>
                            <input
                              type="text"
                              value={currentSlide.secondaryLink || ""}
                              onChange={(e) => handleSlideChange("secondaryLink", e.target.value)}
                              placeholder="e.g. /contact or /about-us"
                              className="saas-input bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSlideChange("secondaryLink", "/contact")}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:text-[#364f85] cursor-pointer"
                          >
                            Contact Page
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSlideChange("secondaryLink", "/about-us")}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:text-[#364f85] cursor-pointer"
                          >
                            About Us
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSlideChange("secondaryLink", "/wish-list")}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:text-[#364f85] cursor-pointer"
                          >
                            Wishlist
                          </button>
                        </div>
                      </div>

                      {/* 6. Custom Banner Images (Optional) */}
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-wider text-gray-800">
                            Custom Background Banner Images (Optional)
                          </h3>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Leave empty to use the built-in default photography background for this slide.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Desktop Banner */}
                          <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide">
                              Desktop Image (1920x1080)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={currentSlide.desktop || ""}
                                onChange={(e) => handleSlideChange("desktop", e.target.value)}
                                placeholder="Image URL or upload"
                                className="saas-input bg-white text-xs"
                              />
                              <label className="shrink-0 px-3 py-2 bg-white border border-gray-300 hover:border-[#364f85] rounded-xl text-gray-700 hover:text-[#364f85] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                                <FaUpload className="text-[10px]" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageUpload(e, "desktop")}
                                  disabled={uploadingImage}
                                />
                              </label>
                            </div>
                          </div>

                          {/* Mobile Banner */}
                          <div className="space-y-2">
                            <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide">
                              Mobile Image (800x1200)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={currentSlide.mobile || ""}
                                onChange={(e) => handleSlideChange("mobile", e.target.value)}
                                placeholder="Image URL or upload"
                                className="saas-input bg-white text-xs"
                              />
                              <label className="shrink-0 px-3 py-2 bg-white border border-gray-300 hover:border-[#364f85] rounded-xl text-gray-700 hover:text-[#364f85] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer">
                                <FaUpload className="text-[10px]" />
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageUpload(e, "mobile")}
                                  disabled={uploadingImage}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* ── RIGHT: Real-time Live Preview (5 Columns) ── */}
                    <div className="lg:col-span-5 sticky top-28 space-y-4">
                      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                          <FaEye className="text-[#364f85]" />
                          <span>Live Banner Preview</span>
                        </div>

                        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                          <button
                            type="button"
                            onClick={() => setPreviewMode("desktop")}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                              previewMode === "desktop"
                                ? "bg-white text-[#364f85] shadow-sm"
                                : "text-gray-500 hover:text-gray-900"
                            }`}
                          >
                            <FaDesktop className="text-xs" />
                            <span>Desktop</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewMode("mobile")}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                              previewMode === "mobile"
                                ? "bg-white text-[#364f85] shadow-sm"
                                : "text-gray-500 hover:text-gray-900"
                            }`}
                          >
                            <FaMobileAlt className="text-xs" />
                            <span>Mobile</span>
                          </button>
                        </div>
                      </div>

                      {/* Visual Screen Frame */}
                      <div className="bg-slate-900 p-3 rounded-3xl shadow-2xl border border-slate-800 flex justify-center">
                        <div
                          className={`relative overflow-hidden rounded-2xl bg-slate-950 transition-all duration-300 ${
                            previewMode === "desktop"
                              ? "w-full aspect-[16/10]"
                              : "w-[280px] aspect-[9/16]"
                          }`}
                          style={{
                            backgroundImage: currentSlide.desktop ? `url(${currentSlide.desktop})` : undefined,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }}
                        >
                          {/* Gradient Overlay */}
                          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40 flex items-center p-6 sm:p-8">
                            <div className="space-y-3.5 max-w-full text-left">
                              
                              {/* Badge */}
                              <span className="inline-block text-[9px] font-extrabold uppercase tracking-[0.25em] text-white bg-white/10 border border-white/20 px-3 py-1 rounded-full backdrop-blur-md">
                                {currentSlide.badge || "Badge Pill Text"}
                              </span>

                              {/* Heading */}
                              <h2 className={`font-black text-white uppercase tracking-tight leading-tight ${
                                previewMode === "desktop" ? "text-xl sm:text-2xl" : "text-base"
                              }`}>
                                {currentSlide.heading || "Quality Products. Trusted Service."}
                              </h2>

                              {/* Description */}
                              <p className={`text-gray-300 leading-relaxed font-medium line-clamp-3 ${
                                previewMode === "desktop" ? "text-xs" : "text-[11px]"
                              }`}>
                                {currentSlide.description || "Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs."}
                              </p>

                              {/* Buttons */}
                              <div className={`flex gap-2 pt-2 ${
                                previewMode === "mobile" ? "flex-col" : "flex-row"
                              }`}>
                                <span className="inline-block bg-[#003575] text-white font-extrabold text-[10px] uppercase tracking-wider py-2.5 px-4 rounded-full text-center shadow-md">
                                  {currentSlide.primaryLabel || "Explore Products"}
                                </span>
                                <span className="inline-block bg-white/10 border border-white/30 text-white font-extrabold text-[10px] uppercase tracking-wider py-2.5 px-4 rounded-full text-center">
                                  {currentSlide.secondaryLabel || "Contact Us"}
                                </span>
                              </div>

                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-center text-xs text-gray-500">
                        Live home page renders using Swiper carousel with 5-second fade transitions.
                      </p>
                    </div>

                  </div>

                </div>
              )}

              {/* ============================================================== */}
              {/* ── SUB-DIVISION 4: SMTP MAIL SERVER ────────────────────────── */}
              {/* ============================================================== */}
              {activeTab === "smtp" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
                    
                    {/* Section Header */}
                    <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg">
                          <FaServer />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-gray-900">
                            Outgoing Email Server (SMTP)
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Configure SMTP credentials so customer order invoices, delivery updates, and cancellation/refund notices are delivered dynamically without hardcoding.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Host */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          SMTP Host Server
                        </label>
                        <input
                          type="text"
                          value={form.smtp.host}
                          onChange={(e) => handleSmtpChange("host", e.target.value)}
                          placeholder="e.g. smtp.gmail.com or mail.almalik.ae"
                          className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">Default for Gmail: smtp.gmail.com</p>
                      </div>

                      {/* Port & Secure */}
                      <div className="grid grid-cols-2 gap-3 items-start">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Port
                          </label>
                          <input
                            type="number"
                            value={form.smtp.port}
                            onChange={(e) => handleSmtpChange("port", e.target.value)}
                            placeholder="587"
                            className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                          />
                          <p className="text-[11px] text-gray-400 mt-1">587 (TLS) or 465 (SSL)</p>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            SSL / TLS
                          </label>
                          <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={form.smtp.secure}
                              onChange={(e) => handleSmtpChange("secure", e.target.checked)}
                              className="w-4 h-4 text-[#364f85] rounded border-gray-300 focus:ring-[#364f85]"
                            />
                            <span className="text-xs font-semibold text-gray-700">SSL (Port 465)</span>
                          </label>
                        </div>
                      </div>

                      {/* Username / Email */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          SMTP Username / User Email
                        </label>
                        <input
                          type="text"
                          value={form.smtp.user}
                          onChange={(e) => handleSmtpChange("user", e.target.value)}
                          placeholder="e.g. your-email@gmail.com"
                          className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                        />
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          SMTP Password / App Password
                        </label>
                        <div className="relative">
                          <input
                            type={showSmtpPass ? "text" : "password"}
                            value={form.smtp.pass}
                            onChange={(e) => handleSmtpChange("pass", e.target.value)}
                            placeholder={form.smtp.pass ? "••••••••••••" : "Enter email password or app password"}
                            className="w-full pl-3.5 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSmtpPass(!showSmtpPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
                          >
                            {showSmtpPass ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">For Gmail, use a 16-character Google App Password.</p>
                      </div>

                      {/* From Name */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Sender Display Name
                        </label>
                        <input
                          type="text"
                          value={form.smtp.fromName}
                          onChange={(e) => handleSmtpChange("fromName", e.target.value)}
                          placeholder="e.g. Al Malik Group"
                          className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                        />
                      </div>

                      {/* From Email */}
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Sender Email Address
                        </label>
                        <input
                          type="email"
                          value={form.smtp.fromEmail}
                          onChange={(e) => handleSmtpChange("fromEmail", e.target.value)}
                          placeholder="e.g. orders@almalik.ae"
                          className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85]"
                        />
                      </div>
                    </div>

                    {/* Test Connection Box */}
                    <div className="mt-6 pt-6 border-t border-gray-100 bg-slate-50 p-5 rounded-xl border border-slate-200/80">
                      <h4 className="text-sm font-bold text-gray-800 mb-1 flex items-center gap-2">
                        <FaPaperPlane className="text-[#364f85] text-xs" />
                        Test SMTP Credentials
                      </h4>
                      <p className="text-xs text-gray-500 mb-3">
                        Send a live test verification email to ensure your SMTP server connects and authenticates properly.
                      </p>

                      <div className="flex flex-col sm:flex-row items-center gap-2.5 max-w-lg">
                        <input
                          type="email"
                          value={testEmailRecipient}
                          onChange={(e) => setTestEmailRecipient(e.target.value)}
                          placeholder={form.smtp.user || "Enter recipient email"}
                          className="w-full sm:flex-1 px-3.5 py-2 bg-white border border-gray-300 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-[#364f85]"
                        />
                        <button
                          type="button"
                          onClick={handleTestSmtp}
                          disabled={testingSmtp}
                          className="w-full sm:w-auto px-4 py-2 bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50 shrink-0 inline-flex items-center justify-center gap-1.5"
                        >
                          <FaPaperPlane size={11} className={testingSmtp ? "animate-pulse" : ""} />
                          <span>{testingSmtp ? "Testing..." : "Send Test Email"}</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Bottom Sticky Action Bar */}
              <div className="sticky bottom-4 z-10 flex items-center justify-between p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-200 shadow-xl">
                <p className="text-xs font-semibold text-gray-500 hidden sm:block">
                  Changes made here instantly update the public site across UAE.
                </p>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-[#364f85] hover:bg-[#2b3f6c] text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
                  >
                    <FaSave />
                    {saving ? "Saving Changes..." : "Save Configuration"}
                  </button>
                </div>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
}
