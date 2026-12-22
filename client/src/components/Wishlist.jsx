import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from "./ProductCard";
import {
  FiHeart,
  FiTrash2,
  FiSearch,
  FiArrowRight,
  FiShoppingBag,
  FiMessageSquare,
  FiGrid,
  FiChevronRight
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { useSiteConfig } from "../context/SiteConfigContext";

const Wishlist = () => {
  const { getWhatsAppLink } = useSiteConfig();
  const [wishList, setWishList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    setWishList(favorites);
  }, []);

  const isFavorite = (id) => {
    return wishList.some((item) => item._id === id);
  };

  const toggleFavorite = (targetItem) => {
    if (!targetItem) return;
    const updated = wishList.filter((item) => item._id !== targetItem._id);
    if (updated.length === wishList.length) {
      updated.push(targetItem);
      toast.success("Added to Wishlist", { theme: "colored" });
    } else {
      toast.success("Removed from Wishlist", { theme: "colored" });
    }
    localStorage.setItem("favorites", JSON.stringify(updated));
    setWishList(updated);
    window.dispatchEvent(new Event("storage"));
  };

  const clearAllWishlist = () => {
    if (window.confirm("Are you sure you want to clear your entire wishlist?")) {
      localStorage.setItem("favorites", JSON.stringify([]));
      setWishList([]);
      window.dispatchEvent(new Event("storage"));
      toast.success("Wishlist cleared", { theme: "colored" });
    }
  };

  // Filter wishlist based on search query
  const filteredWishlist = wishList.filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    const name = item.productName?.toLowerCase() || "";
    const brand = item.brand?.toLowerCase() || "";
    const color = item.color?.toLowerCase() || "";
    return name.includes(query) || brand.includes(query) || color.includes(query);
  });

  // Generate WhatsApp inquiry text for all saved items
  const handleBulkInquiry = () => {
    if (!wishList.length) return;
    const itemsList = wishList
      .map((item, idx) => `${idx + 1}. ${item.productName || 'Product'} (Brand: ${item.brand || 'N/A'}, Price: AED ${item.price || 'N/A'})`)
      .join("\n");
    const message = `Hello Al Malik Groups! I am interested in inquiring about the following saved items from my Wishlist:\n\n${itemsList}\n\nPlease let me know about bulk availability and pricing details.`;
    window.open(getWhatsAppLink(message), "_blank");
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  return (
    <>
      <Helmet>
        <title>My Wishlist | Al Malik Groups</title>
        <meta
          name="description"
          content="View and manage your saved products and favorite stationery items at Al Malik Groups."
        />
        <meta property="og:title" content="My Saved Wishlist | Al Malik Groups" />
        <meta property="og:description" content="View and manage your saved stationery items at Al Malik Groups." />
      </Helmet>

      <div className="bg-slate-50/70 min-h-screen pb-20">
        {/* Banner / Hero Header */}
        <div className="relative bg-gradient-to-r from-slate-900 via-[#1b2b4e] to-[#364f85] text-white py-8 sm:py-12 md:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-md">
          {/* Subtle decorative background circles */}
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-xs sm:text-sm text-slate-300 mb-3 sm:mb-4">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <FiChevronRight className="text-slate-400 text-xs" />
              <span className="text-white font-medium">Wishlist</span>
            </nav>

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-blue-200 border border-white/10 mb-3">
                  <FiHeart className="text-red-400 fill-red-400 text-xs" />
                  Saved Products
                </div>
                <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight font-heading">
                  My Wishlist
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm md:text-base mt-2 max-w-xl leading-relaxed">
                  Keep track of your favorite stationery, office supplies, and school items at Al Malik Groups.
                </p>
              </div>

              {wishList.length > 0 && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  <button
                    onClick={handleBulkInquiry}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-900/20 transition-all duration-200"
                  >
                    <FaWhatsapp className="text-lg" />
                    <span>Inquire All via WhatsApp</span>
                  </button>

                  <button
                    onClick={clearAllWishlist}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-red-500/20 hover:text-red-200 text-slate-200 border border-white/15 font-medium text-xs sm:text-sm transition-all duration-200"
                    title="Clear all saved wishlist items"
                  >
                    <FiTrash2 className="text-base" />
                    <span>Clear All Wishlist</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 relative z-20">
          {!wishList.length ? (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-12 border border-slate-100 shadow-xl shadow-slate-200/50 text-center max-w-xl mx-auto mt-6 sm:mt-8"
            >
              <div className="relative inline-block mb-4 sm:mb-6">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-blue-50 flex items-center justify-center mx-auto shadow-inner">
                  <FiHeart className="text-3xl sm:text-4xl text-[#364f85]" />
                </div>
                <span className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-400 text-white flex items-center justify-center text-xs font-bold shadow-md">
                  0
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Your Wishlist is Empty
              </h2>
              <p className="text-slate-500 text-xs sm:text-sm md:text-base mt-2 sm:mt-3 leading-relaxed max-w-md mx-auto">
                You haven't saved any products to your wishlist yet. Explore our extensive collection of premium stationery and office supplies to save your favorite items.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                <button
                  onClick={() => navigate("/")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#364f85] hover:bg-[#2b3f6b] text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <FiShoppingBag className="text-lg" />
                  <span>Explore Products</span>
                </button>
                <button
                  onClick={() => navigate("/contact")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition-all duration-200"
                >
                  <FiMessageSquare className="text-base" />
                  <span>Contact Sales</span>
                </button>
              </div>
            </motion.div>
          ) : (
            /* Filled Wishlist State */
            <div className="space-y-4 sm:space-y-6 mt-10">
              {/* Toolbar Card */}
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
                  <div className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#364f85] font-bold text-xs sm:text-sm flex items-center gap-2 border border-blue-100">
                    <FiHeart className="fill-[#364f85] text-xs" />
                    <span>{wishList.length} Saved {wishList.length === 1 ? 'Item' : 'Items'}</span>
                  </div>
                  {searchQuery && (
                    <span className="text-xs text-slate-500">
                      {filteredWishlist.length} match{filteredWishlist.length !== 1 ? 'es' : ''}
                    </span>
                  )}
                </div>

                {/* Filter / Search Input */}
                <div className="relative w-full sm:w-72 md:w-80">
                  <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm sm:text-base" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search in saved items..."
                    className="w-full pl-9 pr-8 py-2 sm:py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#364f85]/30 focus:border-[#364f85] transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full w-4 h-4 flex items-center justify-center"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              {/* Wishlist Grid */}
              {filteredWishlist.length > 0 ? (
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                  className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
                >
                  <AnimatePresence>
                    {filteredWishlist.map((item) => (
                      <motion.div
                        key={item._id}
                        variants={fadeInUp}
                        layout
                        exit={{ opacity: 0, scale: 0.9 }}
                      >
                        <ProductCard
                          product={item}
                          isFavorite={isFavorite}
                          toggleFavorite={toggleFavorite}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                /* No Filter Search Matches */
                <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 text-center space-y-3">
                  <FiSearch className="text-2xl sm:text-3xl text-slate-300 mx-auto" />
                  <p className="text-slate-700 text-xs sm:text-sm font-semibold">No items match "{searchQuery}"</p>
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-xs text-[#364f85] font-semibold hover:underline"
                  >
                    Clear search filter
                  </button>
                </div>
              )}

              {/* Bottom Quick Action Banner */}
              <div className="bg-gradient-to-r from-blue-50 via-indigo-50/50 to-slate-50 border border-blue-100 rounded-2xl p-5 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 mt-8 sm:mt-12 shadow-sm">
                <div className="space-y-1 text-center md:text-left">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                    Ready to place a corporate or wholesale order?
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-sm">
                    Contact our sales team directly with your saved items for custom quotes and discounts.
                  </p>
                </div>
                <button
                  onClick={handleBulkInquiry}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 sm:py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-emerald-900/10 transition-all duration-200 whitespace-nowrap"
                >
                  <FaWhatsapp className="text-lg" />
                  <span>Send Wishlist Enquiry</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Wishlist;

