import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { BsHeart, BsGrid, BsChevronDown, BsPerson, BsBoxArrowRight, BsBag, BsBoxSeam } from "react-icons/bs";
import { FaChartBar } from "react-icons/fa";
import { HiMenuAlt3, HiX } from "react-icons/hi";
import logo from "../assets/almalik_logo.png";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishCount, setWishCount] = useState(0);
  const [openSection, setOpenSection] = useState(null);
  const [mobileCategories, setMobileCategories] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef();
  const [isAdmin, setIsAdmin] = useState(
    !!localStorage.getItem("adminToken")
  );
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount, setIsDrawerOpen } = useCart();
  const [userDropdown, setUserDropdown] = useState(false);

  const activeClass = "bg-white text-[#364f85] font-extrabold text-sm px-5 py-2 rounded-full shadow-md shadow-slate-900/10 transition-all duration-300 transform scale-[1.02]";
  const normalClass = "text-white/90 hover:text-white hover:bg-white/10 font-medium text-sm px-5 py-2 rounded-full transition-all duration-300";

  // Handle scroll detection for dynamic glassmorphism header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load wishlist count
  const loadWishlistCount = () => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    setWishCount(favorites.length);
  };

  useEffect(() => {
    fetch("/api/category?limit=1000")
      .then(r => r.json())
      .then(d => setMobileCategories(d.data || []))
      .catch(() => {});
  }, []);

  // Unique sections for mobile drawer
  const mobileSections = mobileCategories.filter(
    (cat, i, self) =>
      cat.sectionId && i === self.findIndex(c => c.sectionId?._id === cat.sectionId?._id)
  ).sort((a, b) => b.sectionId.name.localeCompare(a.sectionId.name));

  useEffect(() => {
    loadWishlistCount();
    window.addEventListener("storage", loadWishlistCount);
    return () => window.removeEventListener("storage", loadWishlistCount);
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      setIsAdmin(!!localStorage.getItem("adminToken"));
    };

    window.addEventListener("authChanged", syncAuth);

    return () => {
      window.removeEventListener("authChanged", syncAuth);
    };
  }, []);

  // Close when clicking outside drawer
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <>
      <header className={`bg-gradient-to-r from-[#003575] via-[#364f85] to-[#2a4073] sticky top-0 z-[100] transition-all duration-300 ${
        scrolled ? " backdrop-blur-xl bg-opacity-95 py-2.5" : "py-3.5"
      }`}>
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-center h-14">

            {/* Logo */}
            <Link to="/" className="flex items-center group">
              <img 
                src={logo} 
                alt="Al Malik Logo" 
                className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105" 
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1.5">
              <NavLink to="/" className={({ isActive }) => isActive ? activeClass : normalClass}>
                Home
              </NavLink>
              <NavLink to="/blog-news" className={({ isActive }) => isActive ? activeClass : normalClass}>
                Blogs & News
              </NavLink>
              <NavLink to="/about-us" className={({ isActive }) => isActive ? activeClass : normalClass}>
                About Us
              </NavLink>
              <NavLink to="/contact" className={({ isActive }) => isActive ? activeClass : normalClass}>
                Contact
              </NavLink>

              <div className="w-px h-6 bg-white/20 mx-3" />

              {/* Cart Desktop Button */}
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="relative flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 border text-white border-white/30 hover:border-white hover:bg-white/10"
                aria-label="Open Cart"
              >
                <BsBag className="text-base" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="bg-amber-400 text-slate-900 text-[11px] font-black flex items-center justify-center min-w-[20px] h-[20px] rounded-full border-2 border-[#364f85] shadow-sm ml-0.5">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Wishlist Desktop Button */}
              <NavLink
                to="/wish-list"
                className={({ isActive }) => 
                  `relative flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 border ${
                    isActive 
                      ? "bg-white text-[#364f85] border-white shadow-md" 
                      : "text-white border-white/30 hover:border-white hover:bg-white/10"
                  }`
                }
              >
                <BsHeart className="text-base" />
                <span>Wishlist</span>
                {wishCount > 0 && (
                  <span className="bg-red-500 text-white text-[11px] font-black flex items-center justify-center min-w-[20px] h-[20px] rounded-full border-2 border-[#364f85] shadow-sm ml-0.5">
                    {wishCount}
                  </span>
                )}
              </NavLink>

              {/* User Account / Auth Button */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserDropdown(!userDropdown)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm bg-white text-[#364f85] shadow-md hover:bg-slate-100 transition"
                  >
                    <BsPerson className="text-base" />
                    <span className="max-w-[120px] truncate">{user.fullName}</span>
                    <BsChevronDown className={`text-xs transition-transform duration-200 ${userDropdown ? "rotate-180" : ""}`} />
                  </button>

                  {userDropdown && (
                    <div 
                      className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 text-slate-800"
                      onClick={() => setUserDropdown(false)}
                    >
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-slate-50 font-medium text-slate-700"
                      >
                        <BsPerson className="text-slate-500" />
                        My Profile
                      </Link>
                      <Link
                        to="/cart"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-slate-50 font-medium text-slate-700"
                      >
                        <BsBag className="text-slate-500" />
                        Cart ({cartCount})
                      </Link>
                      <button
                        onClick={logout}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 font-medium"
                      >
                        <BsBoxArrowRight className="text-red-500" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm bg-white text-[#364f85] hover:bg-slate-100 transition shadow-md"
                >
                  <BsPerson className="text-base" />
                  <span>Login</span>
                </Link>
              )}

              {isAdmin && (
                <NavLink 
                  to="/admin/dashboard" 
                  className={() => {
                    const active = location.pathname.startsWith("/admin");

                    return `relative flex items-center gap-2 px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ml-1 ${
                      active
                        ? "bg-white text-[#364f85] shadow-md font-extrabold"
                        : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
                    }`;
                  }}
                >
                  <FaChartBar className="text-base" />
                  <span>Dashboard</span>
                </NavLink>
              )}
            </nav>

            {/* Mobile Actions Button */}
            <div className="lg:hidden flex items-center gap-2">
              {user ? (
                <Link
                  to="/profile"
                  className="p-2 text-white bg-white/10 rounded-full hover:bg-white/20 transition-all text-sm font-bold flex items-center justify-center"
                  aria-label="Login"
                >
                  <BsPerson className="text-lg" />
                </Link>
              ):
              (
                <Link
                  to="/login"
                  className="p-2 text-white bg-white/10 rounded-full hover:bg-white/20 transition-all text-sm font-bold flex items-center justify-center"
                  aria-label="Login"
                >
                  <BsPerson className="text-lg" />
                </Link>
              )}

              {/* Cart Mobile Button */}
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="relative p-2.5 text-white bg-white/10 rounded-full hover:bg-white/20 transition-all"
                aria-label="Open Cart"
              >
                <BsBag className="text-lg" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-400 text-slate-900 text-[10px] font-extrabold flex items-center justify-center min-w-[18px] h-[18px] rounded-full border-2 border-[#364f85]">
                    {cartCount}
                  </span>
                )}
              </button>

              <NavLink
                to="/wish-list"
                className="relative p-2.5 text-white bg-white/10 rounded-full hover:bg-white/20 transition-all"
                aria-label="Wishlist"
              >
                <BsHeart className="text-lg" />
                {wishCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center min-w-[18px] h-[18px] rounded-full border-2 border-[#364f85]">
                    {wishCount}
                  </span>
                )}
              </NavLink>

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2.5 text-white bg-white/10 rounded-full hover:bg-white/20 transition-all focus:outline-none"
                aria-label="Toggle Menu"
              >
                {menuOpen ? <HiX className="text-xl" /> : <HiMenuAlt3 className="text-xl" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Backdrop */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[990] lg:hidden transition-all duration-300"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Drawer */}
      <div
        ref={menuRef}
        className={`fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white z-[1000] shadow-2xl transform transition-transform duration-300 ease-in-out lg:hidden flex flex-col justify-between
        ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div>
          {/* Drawer Header */}
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Logo" className="h-8 w-auto" />
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-200/60 text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <HiX className="text-lg" />
            </button>
          </div>

          {/* Drawer Links */}
          <nav className="flex flex-col py-3 px-4 space-y-1">
            <NavLink 
              to="/" 
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `${isActive ? "text-[#364f85] font-extrabold bg-blue-50/80" : "text-slate-700 font-medium"} px-4 py-3 text-sm rounded-xl flex items-center transition-all`}
            >
              Home
            </NavLink>

            {user ? (
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 mb-2">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-full bg-[#364f85] text-white flex items-center justify-center font-bold text-xs">
                    {user.fullName?.charAt(0) || "U"}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="py-1.5 px-2 bg-white border border-slate-200 text-slate-700 hover:text-[#364f85] rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition"
                  >
                    <BsPerson />
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="py-1.5 px-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition"
                  >
                    <BsBoxArrowRight />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 mb-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 px-3 bg-[#364f85] text-white text-center rounded-xl text-xs font-bold shadow-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="py-2.5 px-3 border border-slate-200 text-slate-700 text-center rounded-xl text-xs font-bold"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Dynamic Mobile Sections Accordion */}
            {mobileSections.length > 0 && (
              <div className="py-1">
                <div className="px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                  Categories
                </div>
                {mobileSections.map((section) => {
                  const sectionCats = mobileCategories.filter(c => c.sectionId?._id === section.sectionId._id);
                  const isOpen = openSection === section.sectionId._id;
                  return (
                    <div key={section.sectionId._id} className="rounded-xl overflow-hidden mb-1">
                      <button
                        onClick={() => setOpenSection(isOpen ? null : section.sectionId._id)}
                        className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 font-semibold hover:text-[#364f85] transition-all rounded-xl hover:bg-slate-50"
                      >
                        <span className="flex items-center gap-2">
                          <BsGrid className="text-xs text-[#364f85]" />
                          {section.sectionId.name}
                        </span>
                        <BsChevronDown className={`text-xs text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#364f85]' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="bg-slate-50/90 py-2 px-2 rounded-xl my-1 space-y-0.5">
                          <Link
                            to={`/section/${encodeURIComponent(section.sectionId.name)}?id=${section.sectionId._id}`}
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#364f85] uppercase tracking-wider hover:bg-blue-100/50 rounded-lg"
                          >
                            All {section.sectionId.name}
                          </Link>
                          {sectionCats.map(cat => (
                            <Link
                              key={cat._id}
                              to={`/category/${encodeURIComponent(cat.name)}?id=${cat._id}`}
                              onClick={() => setMenuOpen(false)}
                              className="block px-6 py-2 text-xs text-slate-600 hover:text-[#364f85] hover:bg-white rounded-lg transition-colors font-medium"
                            >
                              {cat.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <NavLink 
              to="/blog-news" 
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `${isActive ? "text-[#364f85] font-extrabold bg-blue-50/80" : "text-slate-700 font-medium"} px-4 py-3 text-sm rounded-xl flex items-center transition-all`}
            >
              News & Articles
            </NavLink>

            <NavLink 
              to="/about-us" 
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `${isActive ? "text-[#364f85] font-extrabold bg-blue-50/80" : "text-slate-700 font-medium"} px-4 py-3 text-sm rounded-xl flex items-center transition-all`}
            >
              About Us
            </NavLink>

            <NavLink 
              to="/contact" 
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `${isActive ? "text-[#364f85] font-extrabold bg-blue-50/80" : "text-slate-700 font-medium"} px-4 py-3 text-sm rounded-xl flex items-center transition-all`}
            >
              Contact
            </NavLink>

            <NavLink
              to="/wish-list"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `${isActive ? "text-[#364f85] font-extrabold bg-blue-50/80" : "text-slate-700 font-medium"}
                px-4 py-3 text-sm rounded-xl flex items-center justify-between transition-all`
              }
            >
              <span className="flex items-center gap-2.5">
                <BsHeart className="text-base text-[#364f85]" />
                Wishlist
              </span>
              {wishCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  {wishCount}
                </span>
              )}
            </NavLink>

            {isAdmin && (
              <NavLink 
                to="/admin/dashboard" 
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `${isActive ? "text-amber-700 font-extrabold bg-amber-50" : "text-amber-600 font-semibold"} px-4 py-3 text-sm rounded-xl flex items-center gap-2 transition-all`}
              >
                <FaChartBar className="text-base" />
                Admin Dashboard
              </NavLink>
            )}
          </nav>
        </div>

        {/* Drawer Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/60">
          <p className="text-xs text-slate-400 text-center font-medium">
            Al Malik Groups © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </>
  );
}

