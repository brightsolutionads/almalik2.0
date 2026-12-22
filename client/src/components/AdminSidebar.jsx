import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { 
  FaHome, 
  FaNewspaper, 
  FaStar, 
  FaSignOutAlt, 
  FaBoxes, 
  FaDatabase, 
  FaShoppingBag, 
  FaUsers, 
  FaSlidersH,
  FaStore,
  FaExternalLinkAlt
} from "react-icons/fa";

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const activePage = location.pathname;

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    window.dispatchEvent(new Event("authChanged"));
    toast.success("Logged out successfully");
    navigate("/", { replace: true });
  };

  const navItems = [
    { name: "Overview", path: "/admin/dashboard", icon: <FaHome /> },
    { name: "Products", path: "/admin/products", icon: <FaShoppingBag /> },
    { name: "Categories", path: "/admin/categories", icon: <FaBoxes /> },
    { name: "Sections", path: "/admin/sections", icon: <FaDatabase /> },
    { name: "News", path: "/admin/blogs", icon: <FaNewspaper /> },
    { name: "Reviews", path: "/admin/reviews", icon: <FaStar /> },
    { name: "Customers", path: "/admin/users", icon: <FaUsers /> },
    { name: "Site Config", path: "/admin/site-config", icon: <FaSlidersH /> },
  ];

  return (
    <div className="lg:w-64 w-full bg-gray-900 text-white p-4 lg:p-6 lg:min-h-screen lg:sticky top-0 z-20 shrink-0 shadow-lg flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl lg:text-2xl font-extrabold text-white font-heading tracking-tight ps-2 border-l-[6px] border-[#364f85]">
            Admin Panel
          </h1>
        </div>

        {/* View Storefront Link */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 mb-5 rounded-xl text-xs font-bold text-slate-300 bg-slate-800/80 hover:bg-slate-800 hover:text-white border border-slate-700/60 transition group shadow-2xs"
          title="Open live customer store in a new tab"
        >
          <span className="flex items-center gap-2.5">
            <FaStore className="text-emerald-400 text-sm group-hover:scale-110 transition" />
            <span>View Online Store</span>
          </span>
          <FaExternalLinkAlt className="text-[10px] text-slate-400 group-hover:text-white transition" />
        </a>

        <div className="flex lg:flex-col overflow-x-auto lg:overflow-visible gap-2 lg:gap-2.5 pb-2 lg:pb-0 scrollbar-hide">
          {navItems.map((item) => {
            const isActive = activePage === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 min-w-max lg:min-w-0 ${
                  isActive
                    ? "bg-[#364f85] text-white shadow-md shadow-blue-500/20"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-xs">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 mt-4 lg:mt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 min-w-max lg:min-w-0 text-red-400 hover:bg-red-500 hover:text-white"
        >
          <span className="text-base"><FaSignOutAlt /></span>
          <span className="text-xs">Logout</span>
        </button>
      </div>
    </div>
  );
}
