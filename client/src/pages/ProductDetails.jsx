import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  BsHeart,
  BsHeartFill,
  BsWhatsapp,
  BsEnvelope,
  BsChevronLeft,
  BsChevronRight,
  BsBagPlus,
  BsDash,
  BsPlus,
  BsX
} from "react-icons/bs";
import { toast } from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import ProductCard from "../components/ProductCard";
import { BrandsSwiper } from "../components/BrandsSwiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mailLoading, setMailLoading] = useState(false);
  const [mainImage, setMainImage] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(false);
  const [orderQuantity, setOrderQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const relatedSwiperRef = useRef(null);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { config, getWhatsAppLink } = useSiteConfig();

  // Email Modal State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");

  const [zoomStyle, setZoomStyle] = useState({
    transform: "scale(1)",
    transformOrigin: "center center"
  });

  const handleMouseMove = (e) => {
    if (window.innerWidth < 1024) return;
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({ transformOrigin: `${x}% ${y}%`, transform: "scale(1.5)" });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ transformOrigin: "center center", transform: "scale(1)" });
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) throw new Error("Failed to fetch product");
        const data = await res.json();
        setProduct(data);
        if (data.images?.length > 0) setMainImage(data.images[0]);

        // Fetch related products with intelligent multi-tier fallback
        let relProducts = [];
        const catId = typeof data.categoryId === "object" ? data.categoryId?._id : data.categoryId;
        const secId = typeof data.sectionId === "object" ? data.sectionId?._id : data.sectionId;

        if (catId) {
          try {
            const relRes = await fetch(`/api/products?categoryId=${encodeURIComponent(catId)}&limit=12`);
            if (relRes.ok) {
              const relJson = await relRes.json();
              relProducts = (relJson.products || []).filter(p => p._id !== id);
            }
          } catch (e) {
            console.error("Error fetching category related products:", e);
          }
        }

        // If category has few or no other products, fetch from same section
        if (relProducts.length < 4 && secId) {
          try {
            const secRes = await fetch(`/api/products?sectionId=${encodeURIComponent(secId)}&limit=12`);
            if (secRes.ok) {
              const secJson = await secRes.json();
              const extra = (secJson.products || []).filter(p => p._id !== id && !relProducts.some(rp => rp._id === p._id));
              relProducts = [...relProducts, ...extra];
            }
          } catch (e) {
            console.error("Error fetching section related products:", e);
          }
        }

        // If still fewer than 4, fallback to general catalog products
        if (relProducts.length < 4) {
          try {
            const genRes = await fetch(`/api/products?limit=12`);
            if (genRes.ok) {
              const genJson = await genRes.json();
              const extra = (genJson.products || []).filter(p => p._id !== id && !relProducts.some(rp => rp._id === p._id));
              relProducts = [...relProducts, ...extra];
            }
          } catch (e) {
            console.error("Error fetching general fallback products:", e);
          }
        }

        setRelatedProducts(relProducts);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  useEffect(() => {
    const checkFav = () => {
      if (product) {
        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
        setIsFavorite(favorites.some(item => item._id === product._id));
      }
    };
    checkFav();
    window.addEventListener("storage", checkFav);
    return () => window.removeEventListener("storage", checkFav);
  }, [product]);

  const toggleFavorite = (targetProduct) => {
    if (!targetProduct) return;
    let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    const isFav = favorites.some(item => item._id === targetProduct._id);
    if (isFav) {
      favorites = favorites.filter(item => item._id !== targetProduct._id);
      if (targetProduct._id === product?._id) setIsFavorite(false);
      toast.error("Removed from Wishlist");
    } else {
      favorites.push(targetProduct);
      if (targetProduct._id === product?._id) setIsFavorite(true);
      toast.success("Added to Wishlist");
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    window.dispatchEvent(new Event("storage"));
    setForceUpdate(prev => !prev);
  };

  const handleWhatsAppEnquiry = () => {
    const priceText = product?.price && Number(product.price) > 0
      ? `AED ${Number(product.price).toFixed(2)} (+5% VAT: AED ${(Number(product.price) * 1.05).toFixed(2)})`
      : "Price on Request";

    const text = `Hello! Product Enquiry 🛒\n\nProduct: ${product?.productName}\nBrand: ${product?.brand || "N/A"}\nModel: ${product?.model || "N/A"}\nPrice: ${priceText}\nLink: ${window.location.href}`;
    const target = config?.whatsappWidgetNumber || config?.whatsapp || "";
    const url = getWhatsAppLink ? getWhatsAppLink(text, target) : `https://wa.me/${target.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  // Helper to parse key-value lines from additionalDetails
  const parsedSpecs = (() => {
    if (!product?.additionalDetails) return [];
    return product.additionalDetails
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        const colonIdx = line.indexOf(":");
        if (colonIdx > -1) {
          return {
            label: line.substring(0, colonIdx).trim(),
            value: line.substring(colonIdx + 1).trim()
          };
        }
        return { label: "Specification", value: line };
      });
  })();

  // Helper to parse bold markdown (*bold* or **bold**) inside description
  const renderFormattedText = (line) => {
    if (!line) return "";
    const regex = /(\*\*.*?\*\*|\*.*?\*)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(line.substring(lastIndex, match.index));
      }
      const raw = match[0];
      const content = raw.startsWith("**")
        ? raw.slice(2, -2)
        : raw.slice(1, -1);
      parts.push(
        <strong key={match.index} className="font-extrabold text-slate-900">
          {content}
        </strong>
      );
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) {
      parts.push(line.substring(lastIndex));
    }
    return parts.length > 0 ? parts : line;
  };

  const sendProductEmail = async ({ name, email, phone }) => {
    try {
      setMailLoading(true);
      const res = await fetch("/api/contact/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          enquiryType: "Product Enquiry",
          productName: product.productName,
          category: product.categoryId?.name || "N/A",
          brand: product.brand || "N/A",
          price: product.price ? product.price : "Price on Request",
          color: product.color || "N/A",
          model: product.model || "N/A",
          link: window.location.href,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Enquiry sent successfully");
        setShowEmailModal(false);
        setUserName("");
        setUserEmail("");
        setUserPhone("");
      } else {
        toast.error(data.message || "Failed to send email");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setMailLoading(false);
    }
  };

  const handleEmailSubmit = async () => {
    if (!userName || !userEmail || !userPhone) {
      toast.error("Please fill all required fields");
      return;
    }
    await sendProductEmail({ name: userName, email: userEmail, phone: userPhone });
  };

  const handleEmailEnquiryClick = () => {
    if (user) {
      sendProductEmail({
        name: user.fullName || user.name || "Customer",
        email: user.email,
        phone: user.phone || "Not provided",
      });
    } else {
      setShowEmailModal(true);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8 min-h-[60vh] flex flex-col justify-center items-center">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-[#364f85] rounded-full animate-spin mb-3"></div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Loading Product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg font-bold text-slate-700">Product not found</p>
        <Link to="/" className="inline-block mt-4 text-xs font-bold text-[#364f85] hover:underline">
          ← Return to Home
        </Link>
      </div>
    );
  }

  const hasPrice = product.price && Number(product.price) > 0;
  const isOutOfStock = product.quantity <= 0;

  return (
    <>
      <Helmet>
        <title>{`${product.productName} | Al Malik Groups`}</title>
        <meta
          name="description"
          content={`${product.productName} by ${product.brand || "Al Malik Groups"}. Available at Al Malik Groups UAE.`}
        />
        <meta property="og:title" content={`${product.productName} | Al Malik Groups`} />
      </Helmet>

      <div className="bg-slate-50/50 min-h-screen pb-20">

        {/* ── BREADCRUMB ── */}
        <div className="border-b border-slate-200/80 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <nav className="flex items-center gap-2 text-xs text-slate-500 overflow-x-auto whitespace-nowrap scrollbar-hide">
              <Link to="/" className="hover:text-[#364f85] font-medium transition-colors">
                Home
              </Link>
              {product.sectionId?.name && (
                <>
                  <BsChevronRight size={10} className="text-slate-400 shrink-0" />
                  <Link
                    to={`/section/${encodeURIComponent(product.sectionId.name)}?id=${product.sectionId._id}`}
                    className="hover:text-[#364f85] font-medium transition-colors"
                  >
                    {product.sectionId.name}
                  </Link>
                </>
              )}
              {product.categoryId?.name && (
                <>
                  <BsChevronRight size={10} className="text-slate-400 shrink-0" />
                  <Link
                    to={`/category/${encodeURIComponent(product.categoryId.name)}?id=${product.categoryId._id}`}
                    className="hover:text-[#364f85] font-medium transition-colors"
                  >
                    {product.categoryId.name}
                  </Link>
                </>
              )}
              <BsChevronRight size={10} className="text-slate-400 shrink-0" />
              <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-md">
                {product.productName}
              </span>
            </nav>
          </div>
        </div>

        {/* ── MAIN PRODUCT SECTION ── */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* ── LEFT: IMAGE GALLERY (5 COLUMNS) ── */}
            <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-24">
              
              {/* Main Showcase Canvas */}
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_2px_14px_rgba(0,0,0,0.03)] aspect-square flex items-center justify-center p-8 group">
                
                {/* Stock Status Badge */}
                <div className="absolute top-4 left-4 z-10">
                  {!isOutOfStock ? (
                    product.quantity <= 5 ? (
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-xs inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        Only {product.quantity} Left
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        In Stock ({product.quantity})
                      </span>
                    )
                  ) : (
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-xs inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Floating Wishlist Button */}
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-sm flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-white hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  title={isFavorite ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  {isFavorite ? (
                    <BsHeartFill className="text-rose-500 text-base" />
                  ) : (
                    <BsHeart className="text-base" />
                  )}
                </button>

                {/* Main Image with Smooth Zoom */}
                <div
                  className="w-full h-full relative cursor-zoom-in overflow-hidden flex items-center justify-center"
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                >
                  <img
                    src={mainImage || "https://placehold.co/800x800?text=No+Image"}
                    alt={product.productName}
                    className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 ease-out select-none"
                    style={zoomStyle}
                  />
                </div>
              </div>

              {/* Thumbnails Row */}
              {product.images?.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-hide py-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMainImage(img)}
                      onMouseEnter={() => setMainImage(img)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-2 bg-white border-2 transition-all shrink-0 cursor-pointer flex items-center justify-center overflow-hidden ${
                        img === mainImage
                          ? "border-[#364f85] shadow-sm ring-2 ring-[#364f85]/15 scale-95"
                          : "border-slate-200/80 hover:border-slate-300 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumb ${idx + 1}`}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── RIGHT: BUY BOX & PRODUCT DETAILS (7 COLUMNS) ── */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-[0_2px_14px_rgba(0,0,0,0.03)] space-y-6">

              {/* Brand & Category Overline */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {product.brand && (
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#364f85] font-bold uppercase tracking-wider text-[11px] border border-blue-100">
                    {product.brand}
                  </span>
                )}
                {product.categoryId?.name && (
                  <span className="text-slate-400 font-medium uppercase tracking-wider text-[11px]">
                    • {product.categoryId.name}
                  </span>
                )}
              </div>

              {/* Product Title */}
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                {product.productName}
              </h1>

              {/* Pricing & Stock Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Price
                  </span>
                  {hasPrice ? (
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold text-[#364f85]">AED</span>
                        <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                          {Number(product.price).toFixed(2)}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          (+5% VAT: AED {(Number(product.price) * 0.05).toFixed(2)})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-medium">
                        Total with 5% VAT: <strong className="text-slate-900 font-bold">AED {(Number(product.price) * 1.05).toFixed(2)}</strong>
                      </p>
                    </div>
                  ) : (
                    <span className="text-2xl sm:text-3xl font-black text-[#364f85]">
                      Request on Price
                    </span>
                  )}
                </div>

                {!isOutOfStock ? (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs inline-flex items-center gap-1.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    In Stock ({product.quantity})
                  </span>
                ) : (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs inline-flex items-center gap-1.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Action Box */}
              <div className="space-y-3 pt-1">
                {/* When Product is In Stock & Has Price -> Stepper + Add to Cart */}
                {!isOutOfStock && hasPrice ? (
                  <div className="flex items-center gap-3">
                    {/* Stepper */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50/70 overflow-hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => setOrderQuantity((q) => Math.max(1, q - 1))}
                        disabled={orderQuantity <= 1}
                        className="w-11 h-12 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 disabled:opacity-30 active:scale-95 transition-all cursor-pointer font-bold"
                        title="Decrease"
                      >
                        <BsDash size={18} />
                      </button>
                      <span className="w-12 h-12 flex items-center justify-center text-sm font-bold text-slate-900 bg-white border-x border-slate-200 select-none">
                        {orderQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOrderQuantity((q) => Math.min(product.quantity, q + 1))}
                        disabled={orderQuantity >= product.quantity}
                        className="w-11 h-12 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 disabled:opacity-30 active:scale-95 transition-all cursor-pointer font-bold"
                        title="Increase"
                      >
                        <BsPlus size={18} />
                      </button>
                    </div>

                    {/* Add to Cart CTA */}
                    <button
                      type="button"
                      onClick={() => addToCart(product._id, orderQuantity)}
                      className="flex-1 h-12 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white flex items-center justify-center gap-2 text-sm font-bold shadow-md shadow-[#364f85]/20 hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <BsBagPlus size={18} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                ) : !isOutOfStock && !hasPrice ? (
                  /* When Product Has No Price -> Request on Price Button */
                  <button
                    type="button"
                    onClick={handleWhatsAppEnquiry}
                    className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2 text-sm font-bold shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <BsWhatsapp size={18} />
                    <span>Request on Price (via WhatsApp)</span>
                  </button>
                ) : (
                  /* Out of Stock */
                  <div className="w-full h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center text-sm font-semibold">
                    Product Currently Out of Stock
                  </div>
                )}

                {/* Secondary Enquiries Row */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleWhatsAppEnquiry}
                    className="h-11 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all hover:border-emerald-300 hover:text-emerald-700 active:scale-95 cursor-pointer"
                  >
                    <BsWhatsapp size={15} className="text-emerald-600" />
                    <span>WhatsApp Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleEmailEnquiryClick}
                    disabled={mailLoading}
                    className="h-11 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all hover:border-[#364f85] hover:text-[#364f85] active:scale-95 cursor-pointer disabled:opacity-60"
                  >
                    <BsEnvelope size={15} className="text-[#364f85]" />
                    <span>{mailLoading && !showEmailModal ? "Sending..." : "Enquire by Email"}</span>
                  </button>
                </div>
              </div>

              {/* Quick Details Matrix */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Quick Details
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Brand</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{product.brand || "Al Malik"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Model / Code</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{product.model || "Standard"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Color / Variant</span>
                    <span className="text-xs font-bold text-slate-800 truncate capitalize block">{product.color || "Standard / Multi"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Category</span>
                    <span className="text-xs font-bold text-slate-800 truncate block">{product.categoryId?.name || "General"}</span>
                  </div>
                </div>
              </div>

              {/* Genuine Product Guarantee Line */}
              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100/70 text-xs text-slate-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#364f85] shrink-0"></span>
                <span className="text-[11px] leading-tight">Authentic office & school supplies from <strong>Al Malik Group UAE</strong>.</span>
              </div>

            </div>
          </div>

          {/* ── PRODUCT DETAILS TABS (DESCRIPTION & ADDITIONAL INFO) ── */}
          <div className="mt-12 bg-white rounded-3xl border border-slate-200/80 shadow-[0_2px_14px_rgba(0,0,0,0.03)] overflow-hidden">
            {/* Tab Navigation Header */}
            <div className="border-b border-slate-200/80 px-6 sm:px-8 pt-4 flex items-center gap-6 sm:gap-10 ">
              <button
                type="button"
                onClick={() => setActiveTab("description")}
                className={`pb-4 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer border-b-2 -mb-[2px] ${
                  activeTab === "description"
                    ? "border-[#364f85] text-[#364f85]"
                    : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                Description
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("additional")}
                className={`pb-4 text-xs sm:text-sm font-bold tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer border-b-2 -mb-[2px] ${
                  activeTab === "additional"
                    ? "border-[#364f85] text-[#364f85]"
                    : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                Additional Information
              </button>
            </div>

            {/* Tab Panels */}
            <div className="p-6 sm:p-8">
              {/* ── 1. DESCRIPTION TAB: Formatted with bold parsing (*text* and **text**) ── */}
              {activeTab === "description" && (
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    Product Description
                  </h3>

                  <div className="rounded-2xl bg-slate-50/60 p-6 sm:p-8 border border-slate-200/80 shadow-xs">
                    {product.description ? (
                      <div className="space-y-3.5">
                        {product.description
                          .split("\n")
                          .map((line) => line.trim())
                          .filter((line) => line.length > 0)
                          .map((line, idx) => (
                            <div key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#364f85] mt-2.5 shrink-0"></span>
                              <div className="flex-1">
                                {renderFormattedText(line)}
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 italic">
                        {product.productName} — Available at Al Malik Group. Contact our team via WhatsApp for any product enquiries.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ── 2. ADDITIONAL INFORMATION TAB: Unified Specifications Table ── */}
              {activeTab === "additional" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      Additional Information
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      SKU: ALM-{product._id?.slice(-6).toUpperCase()}
                    </span>
                  </div>

                  <div className="overflow-hidden border border-slate-200/80 rounded-2xl shadow-xs">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <tbody className="divide-y divide-slate-100">
                        {product.brand && (
                          <tr className="bg-slate-50/50">
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500 w-1/3 sm:w-1/4">Brand</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900 font-semibold">{product.brand}</td>
                          </tr>
                        )}
                        {product.model && (
                          <tr>
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">Model / Part No.</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900">{product.model}</td>
                          </tr>
                        )}
                        {product.color && (
                          <tr className="bg-slate-50/50">
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">Color / Variant</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900 capitalize">{product.color}</td>
                          </tr>
                        )}
                        {product.categoryId?.name && (
                          <tr>
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">Category</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900">{product.categoryId.name}</td>
                          </tr>
                        )}
                        {product.sectionId?.name && (
                          <tr className="bg-slate-50/50">
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">Section</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900">{product.sectionId.name}</td>
                          </tr>
                        )}
                        <tr>
                          <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">Stock Availability</td>
                          <td className="py-3.5 px-4 sm:px-6">
                            {product.quantity > 0 ? (
                              <span className="text-emerald-600 font-bold inline-flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                In Stock ({product.quantity} Units Available)
                              </span>
                            ) : (
                              <span className="text-rose-500 font-bold inline-flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                Currently Out of Stock
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50">
                          <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500">VAT Status</td>
                          <td className="py-3.5 px-4 sm:px-6 text-blue-700 font-semibold">
                            {hasPrice ? (
                              <span>5% UAE VAT Applicable (VAT: AED {(Number(product.price) * 0.05).toFixed(2)})</span>
                            ) : (
                              <span>Subject to 5% UAE VAT</span>
                            )}
                          </td>
                        </tr>

                        {/* Dynamic specs from backend product create (Weight, Steel, Dimensions, Material, etc.) */}
                        {parsedSpecs.map((spec, index) => (
                          <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                            <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-500 capitalize">{spec.label}</td>
                            <td className="py-3.5 px-4 sm:px-6 text-slate-900 font-semibold">{spec.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── RELATED PRODUCTS ── */}
          {relatedProducts.length > 0 && (
            <div className="mt-16 sm:mt-20">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200/80">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Related Products
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Customers who viewed this item also explored
                  </p>
                </div>
                {/* Custom Nav Arrows */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => relatedSwiperRef.current?.slidePrev()}
                    className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-[#364f85] transition-all cursor-pointer shadow-xs active:scale-95"
                    title="Previous"
                  >
                    <BsChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => relatedSwiperRef.current?.slideNext()}
                    className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-[#364f85] transition-all cursor-pointer shadow-xs active:scale-95"
                    title="Next"
                  >
                    <BsChevronRight size={14} />
                  </button>
                </div>
              </div>

              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={20}
                onSwiper={(swiper) => {
                  relatedSwiperRef.current = swiper;
                }}
                speed={800}
                autoplay={{ delay: 4000, disableOnInteraction: false }}
                breakpoints={{
                  0: { slidesPerView: 1.2 },
                  480: { slidesPerView: 2 },
                  768: { slidesPerView: 3 },
                  1024: { slidesPerView: 4 },
                  1280: { slidesPerView: 4 },
                }}
                className="carSwiper py-2 px-1"
              >
                {relatedProducts.map((rel) => (
                  <SwiperSlide key={rel._id}>
                    <ProductCard
                      product={rel}
                      isFavorite={(id) => {
                        const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
                        return favorites.some(item => item._id === id);
                      }}
                      toggleFavorite={toggleFavorite}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}

          {/* ── BRANDS SWIPER ── */}
          <div className="mt-16 sm:mt-20 border-t border-slate-200/80 pt-10">
            <BrandsSwiper />
          </div>

        </div>

        {/* ── CLEAN EMAIL ENQUIRY MODAL ── */}
        <AnimatePresence>
          {showEmailModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200"
              >
                {/* Modal Header */}
                <div className="bg-[#364f85] p-6 text-white relative">
                  <button
                    type="button"
                    onClick={() => setShowEmailModal(false)}
                    className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <BsX size={20} />
                  </button>
                  <h3 className="text-lg font-bold">Request a Quote</h3>
                  <p className="text-xs text-blue-100 mt-1 truncate">
                    {product.productName}
                  </p>
                </div>

                {/* Modal Form */}
                <div className="p-6 space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
                      placeholder="e.g. name@company.com"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
                      placeholder="e.g. +971 50 123 4567"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleEmailSubmit}
                    disabled={mailLoading}
                    className="w-full mt-2 py-3 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    {mailLoading ? "Sending Enquiry..." : "Submit Enquiry"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </>
  );
}
