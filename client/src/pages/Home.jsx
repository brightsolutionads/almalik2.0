import { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import about1 from "../assets/about1.jpg";
import { IoIosPricetag } from "react-icons/io";
import { AiOutlineThunderbolt } from "react-icons/ai";
import { BsGlobe2, BsBoxSeam, BsChevronLeft, BsChevronRight, BsArrowRight } from "react-icons/bs";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, EffectFade, Pagination } from "swiper/modules";
import HomeReview from "../components/HomeReview";
import Feedback from "../components/Feedback";
import { motion } from 'framer-motion';
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";
import { toast } from "react-hot-toast";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function Home() {
  const { config } = useSiteConfig();
  const desktopSwiperRef = useRef(null);
  const mobileSwiperRef = useRef(null);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [otherProducts, setOtherProducts] = useState([]);
  const [sections, setSections] = useState([]);
  const [sectionProducts, setSectionProducts] = useState({});
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forceUpdate, setForceUpdate] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // 1. Fetch strictly Featured Products separately
        const featuredRes = await fetch("/api/products?featured=true&limit=8");
        const featuredData = await featuredRes.json();
        setFeaturedProducts(featuredData.products || []);

        // 2. Fetch other (non-featured) products separately
        const otherRes = await fetch("/api/products?featured=false&limit=8");
        const otherData = await otherRes.json();
        setOtherProducts(otherData.products || []);

        // 3. Fetch sections
        const sectionsRes = await fetch("/api/section?limit=6");
        const sectionsData = await sectionsRes.json();
        const fetchedSections = sectionsData.data || [];
        setSections(fetchedSections);

        // 4. Fetch products per section in parallel (excluding featured products)
        const sectionProductMap = {};
        await Promise.all(
          fetchedSections.map(async (section) => {
            const res = await fetch(`/api/products?sectionId=${section._id}&featured=false&limit=8`);
            const data = await res.json();
            sectionProductMap[section._id] = data.products || [];
          })
        );
        setSectionProducts(sectionProductMap);

        const newsRes = await fetch(`/api/blogs`);
        const newsData = await newsRes.json();
        const shuffledNews = [...(newsData.blogs || newsData)]
          .sort(() => Math.random() - 0.5)
          .slice(0, 4);
        setNews(shuffledNews);

      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const isFavorite = (id) => {
    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    return favorites.some((item) => item._id === id);
  };

  const toggleFavorite = (product) => {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    if (favorites.find((item) => item._id === product._id)) {
      favorites = favorites.filter((item) => item._id !== product._id);
      toast.error("Removed from Wishlist", { theme: "colored" });
    } else {
      favorites.push(product);
      toast.success("Added to Wishlist", { theme: "colored" });
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    window.dispatchEvent(new Event("storage"));
    setForceUpdate((prev) => !prev);
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 35 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const fadeIn = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const defaultFallbackImage = about1;

  const heroSlides = (config?.heroSlides && config.heroSlides.length > 0)
    ? config.heroSlides.map((slide, idx) => ({
        badge: slide.badge || "Trusted Since 1973",
        heading: slide.heading || "Quality Products. Trusted Service.",
        description: slide.description || "",
        primaryLabel: slide.primaryLabel || "Explore Products",
        primaryLink: slide.primaryLink || (sections[idx] ? `/section/${sections[idx]?.name}?id=${sections[idx]?._id}` : "/products"),
        secondaryLabel: slide.secondaryLabel || "Contact Us",
        secondaryLink: slide.secondaryLink || "/contact",
        desktop: slide.desktop || defaultFallbackImage,
        mobile: slide.mobile || slide.desktop || defaultFallbackImage,
      }))
    : [
        {
          badge: "Trusted Since 1973",
          heading: "Quality Products. Trusted Service.",
          description:
            "Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs.",
          primaryLink: "/products",
          primaryLabel: "Explore Products",
          secondaryLink: "/contact",
          secondaryLabel: "Contact Us",
          desktop: defaultFallbackImage,
          mobile: defaultFallbackImage,
        },
      ];

  const aboutUs = [
    {
      icon: <BsBoxSeam className="h-7 w-7" />,
      title: "Premium Products",
      desc: "Carefully curated stationery and office supplies for schools, businesses, and individuals across the UAE."
    },
    {
      icon: <IoIosPricetag className="w-7 h-7" />,
      title: "Competitive Pricing",
      desc: "We offer transparent, competitive market prices with exceptional value for every purchase."
    },
    {
      icon: <BsGlobe2 className="w-7 h-7" />,
      title: "Bulk & Wholesale",
      desc: "Special rates for bulk orders. We cater to businesses, schools and corporate clients across the region."
    },
    {
      icon: <AiOutlineThunderbolt className="w-7 h-7" />,
      title: "Fast Delivery",
      desc: "Quick, reliable delivery across the UAE ensuring your stationery needs are always met on time."
    },
  ];

  return (
    <>
      <Helmet>
        <title>Al Malik Groups | Premium Stationery & Office Supplies UAE</title>
        <meta name="description" content="Al Malik Groups is a UAE-based stationery and office supplies company. Explore our wide range of school, office and art supplies with fast delivery across the UAE." />
        <meta name="keywords" content="Al Malik Groups, Stationery UAE, Office Supplies Dubai, School Stationery, Art Supplies UAE, Bulk Stationery, Corporate Stationery" />
        <meta property="og:title" content="Al Malik Groups | Premium Stationery & Office Supplies UAE" />
        <meta property="og:description" content="Al Malik Groups is a UAE-based stationery and office supplies company. Explore our wide range of school, office and art supplies with fast delivery across the UAE." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.almalikgroups.com" />
        <meta name="theme-color" content="#364f85" />
      </Helmet>

      <div className="relative bg-white">

        {/* Hero Section */}
        <div className="relative w-full min-h-[500px] h-[70vh] md:h-screen overflow-hidden">
          {/* Desktop Slider */}
          <div className="absolute inset-0 w-full h-full hidden md:block group">
            <Swiper
              modules={[Navigation, Autoplay, EffectFade, Pagination]}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              speed={1200}
              spaceBetween={0}
              slidesPerView={1}
              loop={true}
              allowTouchMove={true}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              pagination={{
                clickable: true,
              }}
              onSwiper={(swiper) => {
                desktopSwiperRef.current = swiper;
              }}
              className="w-full h-full"
            >
              {heroSlides.map((slide, index) => (
                <SwiperSlide key={index}>
                  <div
                    className="w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${slide.desktop})` }}
                  />
                  <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/80 via-black/50 to-transparent flex items-center">
                    <div className="container mx-auto px-4 lg:px-8">
                      <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeIn}
                        className="max-w-3xl flex flex-col items-start text-left space-y-6"
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-white bg-white/10 border border-white/20 px-4 py-1.5 rounded-full backdrop-blur-md">
                          {slide.badge}
                        </span>
                        <h1 className="text-5xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-tight uppercase font-heading">
                          {slide.heading}
                        </h1>
                        <p className="text-sm sm:text-lg text-gray-300 max-w-xl leading-relaxed font-medium">
                          {slide.description}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full sm:w-auto">
                          <Link to={slide.primaryLink} className="btn-primary inline-flex items-center justify-center gap-2">
                            <span>{slide.primaryLabel}</span>
                            <BsArrowRight className="text-base" />
                          </Link>
                          <Link
                            to={slide.secondaryLink}
                            className="bg-transparent hover:bg-white/10 text-white border border-white/35 backdrop-blur-md font-bold text-xs uppercase tracking-widest rounded-full active:scale-[0.97] transition-all py-4 px-10 text-center min-w-[200px]"
                          >
                            {slide.secondaryLabel}
                          </Link>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Desktop Navigation Arrows */}
            <button
              type="button"
              aria-label="Previous Slide"
              onClick={() => desktopSwiperRef.current?.slidePrev()}
              className="absolute left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-[#364f85] border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 cursor-pointer"
            >
              <BsChevronLeft className="text-xl" />
            </button>
            <button
              type="button"
              aria-label="Next Slide"
              onClick={() => desktopSwiperRef.current?.slideNext()}
              className="absolute right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-[#364f85] border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl hover:scale-110 active:scale-95 cursor-pointer"
            >
              <BsChevronRight className="text-xl" />
            </button>
          </div>

          {/* Mobile Slider */}
          <div className="absolute inset-0 w-full h-full md:hidden">
            <Swiper
              modules={[Navigation, Autoplay, EffectFade, Pagination]}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              speed={1200}
              spaceBetween={0}
              slidesPerView={1}
              loop={true}
              allowTouchMove={true}
              autoplay={{ delay: 5000, disableOnInteraction: false }}
              pagination={{
                clickable: true,
              }}
              onSwiper={(swiper) => {
                mobileSwiperRef.current = swiper;
              }}
              className="w-full h-full"
            >
              {heroSlides.map((slide, index) => (
                <SwiperSlide key={index}>
                  <div
                    className="w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${slide.mobile})` }}
                  />
                  <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-black/30 to-black/70 flex items-center">
                    <div className="container mx-auto px-4">
                      <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeIn}
                        className="flex flex-col items-start text-left space-y-3"
                      >
                        <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-white bg-white/10 border border-white/20 px-3 py-1 rounded-full backdrop-blur-md">
                          {slide.badge}
                        </span>
                        <h1 className="text-3xl font-black text-white tracking-tight leading-tight uppercase font-heading">
                          {slide.heading}
                        </h1>
                        <p className="text-xs text-gray-300 max-w-xs leading-relaxed">
                          {slide.description}
                        </p>
                        <div className="flex gap-3 pt-2">
                          <Link to={slide.primaryLink} className="btn-primary !py-3 !px-6 !text-xs inline-flex items-center justify-center gap-1.5">
                            <span>{slide.primaryLabel}</span>
                            <BsArrowRight className="text-xs" />
                          </Link>
                          <Link
                            to={slide.secondaryLink}
                            className="bg-transparent text-white border border-white/35 backdrop-blur-md font-bold text-[10px] uppercase tracking-widest rounded-full py-3 px-6 text-center"
                          >
                            {slide.secondaryLabel}
                          </Link>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Mobile Navigation Arrows at Bottom */}
            <div className="absolute bottom-5 right-4 z-30 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous Slide"
                onClick={() => mobileSwiperRef.current?.slidePrev()}
                className="w-10 h-10 rounded-full bg-slate-900/70 hover:bg-[#364f85] border border-white/30 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl active:scale-90 cursor-pointer"
              >
                <BsChevronLeft className="text-base" />
              </button>
              <button
                type="button"
                aria-label="Next Slide"
                onClick={() => mobileSwiperRef.current?.slideNext()}
                className="w-10 h-10 rounded-full bg-slate-900/70 hover:bg-[#364f85] border border-white/30 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-xl active:scale-90 cursor-pointer"
              >
                <BsChevronRight className="text-base" />
              </button>
            </div>
          </div>
        </div>

        {/* Promo Banner Grid */}
        {sections && sections.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
            <div className="py-16 bg-white border-b border-gray-100">
              <div className="container mx-auto px-4">
                <div className="max-w-2xl me-auto mb-10">
                  <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
                    Our Sections
                  </h2>
                  <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                    Explore our curated sections for stationery, office, and art supplies.
                  </p>
                </div>

                {/* 3-Column Promo Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4" style={{ minHeight: "480px" }}>

                  {/* Left — large card */}
                  {sections[4] && (
                    <Link
                      to={`/section/${encodeURIComponent(sections[4].name)}?id=${sections[4]._id}`}
                      className="relative rounded-2xl overflow-hidden group block"
                      style={{ minHeight: "480px" }}
                    >
                      <img
                        src={sections[4].image}
                        alt={sections[4].name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
                      <div className="absolute inset-0 flex flex-col justify-end p-7">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-white/80 mb-2">
                          More Deals
                        </span>
                        <h3 className="text-3xl md:text-3xl font-black text-white leading-tight mb-3 drop-shadow">
                          {sections[4].name}
                        </h3>
                        <span className="inline-flex items-center gap-2 self-start bg-white text-gray-900 group-hover:bg-[#364f85] group-hover:text-white font-bold text-xs uppercase tracking-widest rounded-full px-6 py-2.5 transition-all duration-300 shadow-lg group-hover:shadow-xl">
                          Shop Now <span className="text-base">→</span>
                        </span>
                      </div>
                    </Link>
                  )}

                  {/* Center — large card */}
                   <div className="flex flex-col gap-4">
                    {sections[1] && (
                      <Link
                        to={`/section/${encodeURIComponent(sections[1].name)}?id=${sections[1]._id}`}
                        className="relative rounded-2xl overflow-hidden group block flex-1"
                        style={{ minHeight: "228px" }}
                      >
                        <img
                          src={sections[1].image}
                          alt={sections[1].name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-end p-5">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/75 mb-1">
                            {"New Arrival"}
                          </span>
                          <h3 className="text-xl md:text-2xl font-black text-white leading-tight mb-2 drop-shadow">
                            {sections[1].name}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 self-start bg-white text-gray-900 group-hover:bg-[#364f85] group-hover:text-white font-bold text-[10px] uppercase tracking-widest rounded-full px-5 py-2 transition-all duration-300 shadow-md">
                            Shop Now <span>→</span>
                          </span>
                        </div>
                      </Link>
                    )}

                    {sections[3] && (
                      <Link
                        to={`/section/${encodeURIComponent(sections[3].name)}?id=${sections[3]._id}`}
                        className="relative rounded-2xl overflow-hidden group block flex-1"
                        style={{ minHeight: "228px" }}
                      >
                        <img
                          src={sections[3].image}
                          alt={sections[3].name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-end p-5">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/75 mb-1">
                            {"New Collection"}
                          </span>
                          <h3 className="text-xl md:text-2xl font-black text-white leading-tight mb-2 drop-shadow">
                            {sections[3].name}
                          </h3>
                        
                          <span className="inline-flex items-center gap-1.5 self-start bg-white text-gray-900 group-hover:bg-[#364f85] group-hover:text-white font-bold text-[10px] uppercase tracking-widest rounded-full px-5 py-2 transition-all duration-300 shadow-md">
                            Shop Now <span>→</span>
                          </span>
                        </div>
                      </Link>
                    )}
                  </div>

                  {/* Right — two stacked cards */}
                  <div className="flex flex-col gap-4">
                    {sections[2] && (
                      <Link
                        to={`/section/${encodeURIComponent(sections[2].name)}?id=${sections[2]._id}`}
                        className="relative rounded-2xl overflow-hidden group block flex-1"
                        style={{ minHeight: "228px" }}
                      >
                        <img
                          src={sections[2].image}
                          alt={sections[2].name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-end p-5">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/75 mb-1">
                            {"Hot Deals"}
                          </span>
                          <h3 className="text-xl md:text-2xl font-black text-white leading-tight mb-2 drop-shadow">
                            {sections[2].name}
                          </h3>
                        
                          <span className="inline-flex items-center gap-1.5 self-start bg-white text-gray-900 group-hover:bg-[#364f85] group-hover:text-white font-bold text-[10px] uppercase tracking-widest rounded-full px-5 py-2 transition-all duration-300 shadow-md">
                            Shop Now <span>→</span>
                          </span>
                        </div>
                      </Link>
                    )}

                    {sections[0] && (
                      <Link
                        to={`/section/${encodeURIComponent(sections[0].name)}?id=${sections[0]._id}`}
                        className="relative rounded-2xl overflow-hidden group block flex-1"
                        style={{ minHeight: "228px" }}
                      >
                        <img
                          src={sections[0].image}
                          alt={sections[0].name}
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                        <div className="absolute inset-0 flex flex-col justify-end p-5">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white/75 mb-1">
                            {"Hot Deals"}
                          </span>
                          <h3 className="text-xl md:text-2xl font-black text-white leading-tight mb-2 drop-shadow">
                            {sections[0].name}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 self-start bg-white text-gray-900 group-hover:bg-[#364f85] group-hover:text-white font-bold text-[10px] uppercase tracking-widest rounded-full px-5 py-2 transition-all duration-300 shadow-md">
                            Shop Now <span>→</span>
                          </span>
                        </div>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============================================================== */}
        {/* ── FEATURED PRODUCTS (Blue-Themed Spotlight Highlight) ─────── */}
        {/* ============================================================== */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
          <div className="relative py-20 bg-gradient-to-b from-blue-50/70 via-slate-50/40 to-white border-y border-blue-100/70 overflow-hidden">
            {/* Top Blue Accent Strip */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-[#364f85] to-blue-600" />

            {/* Glowing Blue Ambient Orbs */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 -right-24 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-[#364f85]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-4 sm:px-6 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#364f85] border border-blue-200/80 shadow-xs mb-3">
                    ⭐ Special Spotlight Selection
                  </span>
                  <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight font-heading">
                    Featured{" "}
                    <span className="text-[#364f85]">
                      Collection
                    </span>
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-xl leading-relaxed">
                    Handpicked top-tier products — exceptional quality stationery, office essentials, and exclusive deals.
                  </p>
                </div>
                <Link
                  to="/wish-list"
                  className="hidden sm:inline-flex items-center gap-2 bg-[#364f85] hover:bg-[#25375d] text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
                >
                  <span>View All Featured</span>
                  <BsArrowRight className="text-sm" />
                </Link>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
              ) : featuredProducts.length === 0 ? (
                <div className="text-center py-10 bg-white/70 backdrop-blur-sm rounded-2xl border border-blue-100 p-8">
                  <p className="text-gray-500 font-medium">No featured products available at this moment.</p>
                </div>
              ) : (
                <Swiper
                  modules={[Navigation, Autoplay]}
                  spaceBetween={24}
                  navigation
                  speed={1400}
                  loop={featuredProducts.length > 3}
                  allowTouchMove={true}
                  autoplay={{ delay: 3500, disableOnInteraction: false }}
                  breakpoints={{
                    0: { slidesPerView: 1 },
                    640: { slidesPerView: 2 },
                    1024: { slidesPerView: 3 },
                    1280: { slidesPerView: 5 },
                  }}
                  className="carSwiper px-1 py-4"
                >
                  {featuredProducts.map((product) => (
                    <SwiperSlide key={product._id}>
                      <ProductCard
                        product={product}
                        isFavorite={isFavorite}
                        toggleFavorite={toggleFavorite}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              )}

              <div className="mt-6 sm:hidden text-center">
                <Link
                  to="/wish-list"
                  className="inline-flex items-center gap-2 bg-[#364f85] text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow-md"
                >
                  <span>View All Featured →</span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Other Products (Separated Non-featured Products) */}
        {otherProducts.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
            <div className="py-16 bg-white border-b border-gray-100">
              <div className="container mx-auto px-4">
                <div className="flex items-end justify-between mb-12">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#364f85] bg-blue-50 border border-blue-100 px-3 py-1 rounded-full mb-3 inline-block">
                      Store Catalog
                    </span>
                    <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
                      Other Products
                    </h2>
                    <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                      Explore our wide range of stationery, corporate supplies, and everyday essentials.
                    </p>
                  </div>
                  <Link
                    to="/wish-list"
                    className="hidden sm:inline-flex items-center gap-2 text-[#364f85] font-bold text-sm hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    View All Products →
                  </Link>
                </div>

                <Swiper
                  modules={[Navigation, Autoplay]}
                  spaceBetween={24}
                  navigation
                  speed={1200}
                  loop={otherProducts.length > 3}
                  allowTouchMove={true}
                  autoplay={{ delay: 4000, disableOnInteraction: false }}
                  breakpoints={{
                    0: { slidesPerView: 1 },
                    640: { slidesPerView: 2 },
                    1024: { slidesPerView: 3 },
                    1280: { slidesPerView: 5 },
                  }}
                  className="carSwiper px-1 py-4"
                >
                  {otherProducts.map((product) => (
                    <SwiperSlide key={product._id}>
                      <ProductCard
                        product={product}
                        isFavorite={isFavorite}
                        toggleFavorite={toggleFavorite}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          </motion.div>
        )}

        {/* Per-Section Product Swipers */}
        {sections.map((section) => {
          const products = sectionProducts[section._id] || [];
          if (products.length === 0) return null;
          return (
            <motion.div key={section._id} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
              <div className="py-14 bg-white border-b border-gray-100">
                <div className="container mx-auto px-4">
                  <div className="flex items-end justify-between mb-10">
                    <div>
                      <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
                        {section.name}
                      </h2>
                      <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                        Browse our collection of {section.name.toLowerCase()} products.
                      </p>
                    </div>
                    <Link
                      to={`/section/${encodeURIComponent(section.name)}?id=${section._id}`}
                      className="hidden sm:inline-flex items-center gap-2 text-[#364f85] font-bold text-sm hover:underline underline-offset-4 whitespace-nowrap"
                    >
                      View All →
                    </Link>
                  </div>

                  <Swiper
                    modules={[Navigation, Autoplay]}
                    spaceBetween={24}
                    navigation
                    speed={1200}
                    loop={products.length > 3}
                    allowTouchMove={true}
                    autoplay={{ delay: 3600, disableOnInteraction: false }}
                    breakpoints={{
                      0: { slidesPerView: 1 },
                      640: { slidesPerView: 2 },
                      1024: { slidesPerView: 3 },
                      1280: { slidesPerView: 5 },
                    }}
                    className="carSwiper px-1 py-4"
                  >
                    {products.map((product) => (
                      <SwiperSlide key={product._id}>
                        <ProductCard
                          product={product}
                          isFavorite={isFavorite}
                          toggleFavorite={toggleFavorite}
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  <div className="mt-4 sm:hidden text-center">
                    <Link
                      to={`/section/${encodeURIComponent(section.name)}?id=${section._id}`}
                      className="inline-flex items-center gap-2 text-[#364f85] font-bold text-sm hover:underline underline-offset-4"
                    >
                      View All {section.name} →
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}

       

         {/* Why Choose Us */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
          <div className="bg-gray-50/50 py-16 border-b border-gray-100">
            <div className="container mx-auto px-4">
              <div className="max-w-2xl me-auto mb-12">
                <h2 className="text-2xl ps-2 border-l-[6px] border-[#364f85] md:text-4xl font-extrabold text-gray-900 font-heading">
                  Why Choose <span className="text-[#364f85]">Al Malik Groups?</span>
                </h2>
                <p className="text-gray-500 ps-4 text-md mt-3 leading-relaxed text-start">
                  Your trusted partner for premium stationery and office supplies across the UAE.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {aboutUs.map((item, i) => (
                  <div key={i} className="group relative overflow-hidden rounded-[28px] border border-sky-100 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-sky-500 hover:shadow-2xl">
                    <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-[#364f85] via-blue-500 to-cyan-400"></div>
                    <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#364f85] to-blue-700 text-white shadow-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                      {item.icon}
                    </div>
                    <div className="relative">
                      <h3 className="text-xl font-bold text-gray-900 transition-colors group-hover:text-[#364f85]">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-gray-600">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* News / Blogs */}
        {news.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
            <div className="py-16 bg-white border-b border-gray-100">
              <div className="container mx-auto px-4">
                <div className="max-w-2xl me-auto mb-12">
                  <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
                    Latest News
                  </h2>
                  <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                    Stay updated with the latest news and updates from Al Malik Groups.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {news.map((blog) => (
                    <div
                      key={blog._id}
                      className="group flex flex-col md:flex-row bg-white rounded-2xl overflow-hidden border border-gray-200 shadow hover:shadow-xl transition-all duration-500"
                    >
                      <Link to={`blog-news/${blog._id}`} className="md:w-96 h-60 md:h-auto overflow-hidden">
                        <img
                          src={blog.image}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                        />
                      </Link>

                      <div className="flex-1 p-6 flex flex-col justify-between">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-widest text-[#364f85]">
                            News
                          </span>
                          <h2 className="mt-2 text-2xl font-bold text-gray-900 line-clamp-2">
                            <Link to={`blog-news/${blog._id}`}>{blog.title}</Link>
                          </h2>
                          <p className="mt-4 text-gray-600 line-clamp-4 leading-7">{blog.description}</p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t pt-4">
                          <span className="text-sm text-gray-400">
                            {new Date(blog.createdAt).toLocaleDateString()}
                          </span>
                          <Link
                            to={`blog-news/${blog._id}`}
                            className="px-5 py-2 rounded-full bg-black text-white hover:bg-[#364f85] transition duration-300"
                          >
                            Read More
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Reviews and Feedback */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
          <HomeReview />
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={fadeInUp}>
          <Feedback />
        </motion.div>

      </div>
    </>
  );
}