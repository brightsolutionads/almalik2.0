import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaImages,
  FaTag,
  FaHeading,
  FaAlignLeft,
  FaLink,
  FaSave,
  FaPlus,
  FaTrash,
  FaDesktop,
  FaMobileAlt,
  FaUndo,
  FaExternalLinkAlt,
  FaEye,
  FaUpload,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { handleAuthError } from "../../utils/authHandler";

const DEFAULT_SLIDES = [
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

export default function HeroBanners() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const { refreshConfig } = useSiteConfig();

  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [previewMode, setPreviewMode] = useState("desktop"); // "desktop" | "mobile"
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sections, setSections] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [configRes, secRes] = await Promise.all([
          fetch("/api/site-config"),
          fetch("/api/section?limit=10"),
        ]);

        if (configRes.ok) {
          const configData = await configRes.json();
          if (configData.heroSlides && configData.heroSlides.length > 0) {
            setSlides(configData.heroSlides);
          }
        }

        if (secRes.ok) {
          const secData = await secRes.json();
          setSections(secData.data || []);
        }
      } catch (err) {
        console.error("Failed to load hero banners:", err);
        toast.error("Failed to load hero banner data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const currentSlide = slides[activeSlideIndex] || slides[0] || {};

  const handleSlideChange = (field, value) => {
    setSlides((prev) => {
      const updated = [...prev];
      updated[activeSlideIndex] = {
        ...updated[activeSlideIndex],
        [field]: value,
      };
      return updated;
    });
  };

  const handleAddSlide = () => {
    if (slides.length >= 6) {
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
    setSlides((prev) => [...prev, newSlide]);
    setActiveSlideIndex(slides.length);
    toast.success("New hero slide added!");
  };

  const handleDeleteSlide = (indexToDelete) => {
    if (slides.length <= 1) {
      toast.error("You must keep at least 1 hero banner slide");
      return;
    }
    setSlides((prev) => prev.filter((_, idx) => idx !== indexToDelete));
    if (activeSlideIndex >= indexToDelete) {
      setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
    }
    toast.success("Slide removed");
  };

  const handleResetToDefaults = () => {
    if (window.confirm("Reset all hero banner slides back to system defaults?")) {
      setSlides(DEFAULT_SLIDES);
      setActiveSlideIndex(0);
      toast.success("Reset to default banner configuration");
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

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ heroSlides: slides }),
      });

      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save hero banners");

      await refreshConfig(data.config || { heroSlides: slides });
      toast.success("Home page hero banners updated globally!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update banners");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="container m-auto max-w-7xl space-y-6">

          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight ps-2 border-l-[6px] border-[#364f85]">
                Home Hero Banners & Slider
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Configure badge pills, headlines, sub-descriptions, button labels, and navigation URLs for the home page.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetToDefaults}
                disabled={saving || loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-xs transition cursor-pointer"
                title="Reset to initial factory defaults"
              >
                <FaUndo />
                <span>Defaults</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2b3f6c] text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
              >
                <FaSave />
                {saving ? "Saving..." : "Save Banners"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="py-24 text-center text-gray-400 font-medium">Loading banner configuration...</div>
          ) : (
            <>
              {/* Slide Selector Tabs */}
              <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-2">
                  {slides.map((slide, idx) => (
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

                  {slides.length < 6 && (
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

                {slides.length > 1 && (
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

              {/* Main 2-Column Layout: Form on Left, Live Interactive Preview on Right */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* ── LEFT: Configuration Form (7 Columns) ── */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-6">
                  
                  {/* Slide Title and Tag */}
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
                      All fields live-update in preview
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
                      The high-impact title displayed in bold uppercase font.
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
                      Clear explanatory copy under the headline.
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

                  {/* 6. Banner Images (Optional Custom Uploads) */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-gray-800">
                        Custom Background Banner Images (Optional)
                      </h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Leave empty to keep the default photography background for this slide.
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
                      {/* Gradient Overlay matching live site */}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40 flex items-center p-6 sm:p-8">
                        <div className="space-y-4 max-w-full text-left">
                          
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
                          <div className={`flex gap-2.5 pt-2 ${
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
            </>
          )}

        </div>
      </div>
    </div>
  );
}
