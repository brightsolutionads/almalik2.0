import { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import Feedback from "../components/Feedback";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import ProductCardSkeleton from "../components/ProductCardSkeleton";
import { BsChevronLeft, BsChevronRight, BsSearch, BsSliders2 } from "react-icons/bs";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

export default function SectionPage() {
  const { sectionName } = useParams();
  const [searchParams] = useSearchParams();
  const sectionId = searchParams.get("id");
  const productsPerPage = 18;

  // States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [priceRange, setPriceRange] = useState(100000);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sideBar, setsideBar] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const catSwiperRef = useRef(null);

  const [filters, setFilters] = useState({
    search: "",
    categoryId: "",
    brand: "",
    model: "",
    color: "",
    sort: "",
  });

  // Filter options from backend
  const [filterOptions, setFilterOptions] = useState({
    brands: [],
    categories: [],
    models: [],
    colors: [],
  });

  // Force re-render to update favorite heart
  const [forceUpdate, setForceUpdate] = useState(false);

  const scrollToTopDesktop = () => {
    if (window.innerWidth > 768) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };



  // --- Fetch filter options whenever section or category changes ---
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const params = new URLSearchParams();
        if (sectionId) params.set("sectionId", sectionId);
        if (filters.categoryId) params.set("categoryId", filters.categoryId);
        const res = await fetch(`/api/products/filters?${params}`);
        const data = await res.json();
        setFilterOptions((prev) => ({ ...prev, ...data }));
      } catch (err) {
        console.error(err);
      }
    };
    fetchFilterOptions();
  }, [sectionId, filters.categoryId]);

  // --- Fetch categories for current section ---
  useEffect(() => {
    const fetchCategories = async () => {
      if (!sectionId) return;
      try {
        const res = await fetch(`/api/category?limit=1000&sectionId=${sectionId}`);
        const data = await res.json();
        setFilterOptions((prev) => ({ ...prev, categories: data.data || [] }));
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, [sectionId]);

  useEffect(() => {
    scrollToTopDesktop();
  }, [currentPage]);

  // --- Fetch products whenever filters or page change ---
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          ...(sectionId && { sectionId }),
          page: currentPage,
          limit: productsPerPage,
          ...(filters.search && { search: filters.search }),
          ...(filters.categoryId && { categoryId: filters.categoryId }),
          ...(filters.brand && { brand: filters.brand }),
          ...(filters.model && { model: filters.model }),
          ...(filters.color && { color: filters.color }),
          ...(filters.sort && { sort: filters.sort }),
          ...(priceRange < 100000 && { maxPrice: priceRange }),
        });

        const res = await fetch(`/api/products?${params}`);
        const data = await res.json();

        setProducts(data.products || []);
        setTotalProducts(data.total || 0);
        setTotalPages(data.pages || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, filters, priceRange, forceUpdate, sectionId]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
    setCurrentPage(1);
  };

  const handleCategorySelect = (catId) => {
    setFilters((prev) => ({
      ...prev,
      categoryId: prev.categoryId === catId ? "" : catId,
    }));
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      categoryId: "",
      brand: "",
      model: "",
      color: "",
      sort: "",
    });
    setPriceRange(100000);
    setCategorySearch("");
    setCurrentPage(1);
  };

  // Favorites
  const isFavorite = (id) => {
    const favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    return favorites.some((p) => p._id === id);
  };

  const toggleFavorite = (product) => {
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
    if (favorites.find((p) => p._id === product._id)) {
      favorites = favorites.filter((p) => p._id !== product._id);
      toast.error("Removed from Wishlist");
    } else {
      favorites.push(product);
      toast.success("Added to Wishlist");
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    window.dispatchEvent(new Event("storage"));
    setForceUpdate((prev) => !prev);
  };

  // Filter categories by sidebar search input
  const searchedCategories = (filterOptions.categories || []).filter((cat) =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  return (
    <>
      <Helmet>
        <title>{sectionName ? `${sectionName} | Al Malik Groups` : "Products | Al Malik Groups"}</title>
        <meta
          name="description"
          content={`Explore ${sectionName || "products"} at Al Malik Groups UAE. High quality stationery and office supplies.`}
        />
        <meta property="og:title" content={sectionName ? `${sectionName} | Al Malik Groups` : "Products | Al Malik Groups"} />
      </Helmet>

      <div className="bg-slate-50/60 min-h-screen py-6 sm:py-8">
        <div className="container mx-auto px-4 sm:px-6">

          {/* ============================================================== */}
          {/* ── TOP CATEGORIES CHIPS BAR ────────────────────────────────── */}
          {/* ============================================================== */}
          {filterOptions.categories && filterOptions.categories.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 mb-8 shadow-xs">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#364f85]"></span>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Categories in {sectionName}
                  </h3>
                  <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                    ({filterOptions.categories.length} available)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => catSwiperRef.current?.slidePrev()}
                    className="w-7 h-7 rounded-full border border-slate-200 hover:border-[#364f85] text-slate-500 hover:text-[#364f85] flex items-center justify-center transition-all bg-white hover:bg-slate-50 cursor-pointer shadow-xs"
                    title="Previous Categories"
                  >
                    <BsChevronLeft size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => catSwiperRef.current?.slideNext()}
                    className="w-7 h-7 rounded-full border border-slate-200 hover:border-[#364f85] text-slate-500 hover:text-[#364f85] flex items-center justify-center transition-all bg-white hover:bg-slate-50 cursor-pointer shadow-xs"
                    title="Next Categories"
                  >
                    <BsChevronRight size={12} />
                  </button>
                </div>
              </div>

              {/* Autoplay Category Chips Slider */}
              <div className="py-1">
                <Swiper
                  modules={[Navigation, Autoplay]}
                  spaceBetween={10}
                  slidesPerView="auto"
                  speed={700}
                  autoplay={{
                    delay: 2500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  loop={filterOptions.categories.length > 5}
                  onSwiper={(swiper) => {
                    catSwiperRef.current = swiper;
                  }}
                  className="w-full"
                >
                  {/* All in Section Chip */}
                  <SwiperSlide className="!w-auto">
                    <button
                      type="button"
                      onClick={() => handleCategorySelect("")}
                      className={`px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-2 border select-none cursor-pointer ${
                        !filters.categoryId
                          ? "bg-[#364f85] text-white border-[#364f85] shadow-sm shadow-[#364f85]/25"
                          : "bg-slate-50/80 hover:bg-slate-100/80 text-slate-700 border-slate-200/80 hover:border-slate-300"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${!filters.categoryId ? "bg-white" : "bg-slate-400"}`}></span>
                      <span>All in {sectionName}</span>
                    </button>
                  </SwiperSlide>

                  {filterOptions.categories.map((cat) => {
                    const isSelected = filters.categoryId === cat._id;
                    return (
                      <SwiperSlide key={cat._id} className="!w-auto">
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(cat._id)}
                          className={`px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-2 border select-none cursor-pointer ${
                            isSelected
                              ? "bg-[#364f85] text-white border-[#364f85] shadow-sm shadow-[#364f85]/25"
                              : "bg-slate-50/80 hover:bg-slate-100/80 text-slate-700 border-slate-200/80 hover:border-slate-300"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-slate-400"}`}></span>
                          <span>{cat.name}</span>
                        </button>
                      </SwiperSlide>
                    );
                  })}
                </Swiper>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* ── MAIN CONTENT: SIDEBAR FILTERS + PRODUCT GRID ────────────── */}
          {/* ============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

            {/* ── LEFT SIDEBAR (FILTERS) ── */}
            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24 space-y-4">
                
                {/* Mobile Filter Toggle Button */}
                <button
                  type="button"
                  onClick={() => setsideBar(!sideBar)}
                  className="lg:hidden w-full py-2.5 px-4 bg-[#364f85] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  <BsSliders2 size={14} />
                  <span>{sideBar ? "Hide Filters" : "Show Filters"}</span>
                </button>

                <div
                  className={`bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 ${
                    sideBar ? "block" : "hidden lg:block"
                  }`}
                >
                  {/* Filter Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="text-base font-bold text-slate-900">Filters</h3>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors uppercase tracking-wider cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Categories Search & List (Like Image 3) */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Categories
                    </h4>
                    
                    {/* Search Category Box */}
                    <div className="relative mb-2.5">
                      <BsSearch className="absolute left-3 top-3 text-slate-400 text-xs" />
                      <input
                        type="text"
                        placeholder="Search categories..."
                        value={categorySearch}
                        onChange={(e) => setCategorySearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:outline-none focus:border-[#364f85] transition-all"
                      />
                    </div>

                    <ul className="space-y-1 max-h-56 overflow-y-auto scrollbar-thin pr-1">
                      <li
                        onClick={() => handleCategorySelect("")}
                        className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
                          !filters.categoryId
                            ? "bg-[#364f85] text-white shadow-xs"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span>All Categories</span>
                      </li>
                      {searchedCategories.map((cat) => {
                        const isSelected = filters.categoryId === cat._id;
                        return (
                          <li
                            key={cat._id}
                            onClick={() => handleCategorySelect(cat._id)}
                            className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between ${
                              isSelected
                                ? "bg-[#364f85] text-white shadow-xs"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{cat.name}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Search by Product Name */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-2">
                      Search Products
                    </label>
                    <input
                      type="text"
                      name="search"
                      placeholder="e.g. Pen, Paper, Folder..."
                      value={filters.search}
                      onChange={handleFilterChange}
                      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:outline-none focus:border-[#364f85] transition-all"
                    />
                  </div>

                  {/* Max Price Range Slider */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Max Price
                      </label>
                      <span className="text-xs font-extrabold text-[#364f85]">
                        AED {Number(priceRange).toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100000"
                      step="50"
                      value={priceRange}
                      onChange={(e) => setPriceRange(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#364f85]"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-semibold">
                      <span>AED 0</span>
                      <span>AED 100,000</span>
                    </div>
                  </div>

                  {/* Brand Selector */}
                  {filterOptions.brands && filterOptions.brands.length > 0 && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                        Brand
                      </label>
                      <Select
                        name="brand"
                        value={filters.brand}
                        options={filterOptions.brands}
                        onChange={handleFilterChange}
                        label="All Brands"
                      />
                    </div>
                  )}

                  {/* Color Selector */}
                  {filterOptions.colors && filterOptions.colors.length > 0 && (
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-1.5">
                        Color
                      </label>
                      <Select
                        name="color"
                        value={filters.color}
                        options={filterOptions.colors}
                        onChange={handleFilterChange}
                        label="All Colors"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── RIGHT PRODUCT GRID (Like Image 3) ── */}
            <div className="lg:col-span-3">
              
              {/* Grid Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {sectionName}
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {totalProducts} Products Available
                  </p>
                </div>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                    Sort By:
                  </span>
                  <select
                    name="sort"
                    value={filters.sort}
                    onChange={handleFilterChange}
                    className="border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-slate-700 cursor-pointer focus:outline-none focus:border-[#364f85] transition-all"
                  >
                    <option value="">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="oldest">Oldest</option>
                    <option value="priceLow">Price: Low → High</option>
                    <option value="priceHigh">Price: High → Low</option>
                  </select>
                </div>
              </div>

              {/* Products List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {loading ? (
                  [...Array(6)].map((_, index) => (
                    <ProductCardSkeleton key={index} />
                  ))
                ) : products.length > 0 ? (
                  products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      isFavorite={isFavorite}
                      toggleFavorite={toggleFavorite}
                    />
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-slate-200/80 text-center p-6">
                    <p className="text-base font-bold text-slate-800">No Products Found</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm">
                      We couldn't find any products matching your current filters. Try resetting the filters or searching for something else.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 bg-[#364f85] text-white rounded-xl text-xs font-bold hover:bg-[#25375d] transition-all cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
          {/* Customer Reviews/Feedback */}
          <div className="mt-14">
            <Feedback />
          </div>
      </div>
    </>
  );
}

// --- Simple Select Component ---
function Select({ name, value, options, onChange, label }) {
  return (
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:outline-none focus:border-[#364f85] transition-colors cursor-pointer"
    >
      <option value="">{label}</option>
      {options.map((opt) => {
        const isObject = typeof opt === "object" && opt !== null;
        const optValue = isObject ? opt._id : opt;
        const optLabel = isObject ? opt.name : opt;
        return (
          <option key={optValue} value={optValue}>
            {optLabel}
          </option>
        );
      })}
    </select>
  );
}
