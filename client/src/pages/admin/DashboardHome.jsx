import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaBoxes,
  FaDatabase,
  FaShoppingBag,
  FaUsers,
  FaExclamationTriangle,
  FaPlus,
  FaArrowRight,
  FaClipboardList,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaTimes,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { handleAuthError } from "../../utils/authHandler";

export default function DashboardHome() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const [data, setData] = useState({
    stats: {
      totalProducts: 0,
      totalCategories: 0,
      totalSections: 0,
      totalUsers: 0,
      totalBlogs: 0,
      lowStockProducts: 0,
      outOfStockProducts: 0,
    },
    recentProducts: [],
  });
  const [loading, setLoading] = useState(true);

  // Password Change Modal States
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordUpdating, setPasswordUpdating] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError("New password cannot be the same as your current password.");
      return;
    }

    try {
      setPasswordUpdating(true);
      const res = await fetch("/api/admin/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.message || "Failed to change password");
        return;
      }

      toast.success(data.message || "Password updated successfully!");
      setIsPasswordModalOpen(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPasswordError(err.message || "Network error. Failed to change password.");
    } finally {
      setPasswordUpdating(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (handleAuthError(res, navigate)) return;
        if (res.ok) {
          const resData = await res.json();
          setData(resData);
        }
      } catch (err) {
        console.error("Dashboard stats error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token, navigate]);

  const statCards = [
    {
      title: "Total Products",
      value: data.stats.totalProducts,
      icon: <FaShoppingBag className="text-blue-600 text-2xl" />,
      bg: "bg-blue-50 border-blue-100",
      link: "/admin/products",
      linkText: "Manage Products",
    },
    {
      title: "Categories",
      value: data.stats.totalCategories,
      icon: <FaBoxes className="text-indigo-600 text-2xl" />,
      bg: "bg-indigo-50 border-indigo-100",
      link: "/admin/categories",
      linkText: "View Categories",
    },
    {
      title: "Sections",
      value: data.stats.totalSections,
      icon: <FaDatabase className="text-purple-600 text-2xl" />,
      bg: "bg-purple-50 border-purple-100",
      link: "/admin/sections",
      linkText: "View Sections",
    },
    {
      title: "Registered Users",
      value: data.stats.totalUsers,
      icon: <FaUsers className="text-emerald-600 text-2xl" />,
      bg: "bg-emerald-50 border-emerald-100",
      link: "/admin/users",
      linkText: "Manage Users",
    },
    {
      title: "Low Stock Alert",
      value: data.stats.lowStockProducts,
      icon: <FaExclamationTriangle className="text-amber-600 text-2xl" />,
      bg: "bg-amber-50 border-amber-100",
      badge: "≤ 5 items",
      link: "/admin/products",
      linkText: "Check Stock",
    },
    {
      title: "Out of Stock",
      value: data.stats.outOfStockProducts,
      icon: <FaExclamationTriangle className="text-red-600 text-2xl" />,
      bg: "bg-red-50 border-red-100",
      badge: "Needs Reorder",
      link: "/admin/products",
      linkText: "View Missing",
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight ps-2 border-l-[6px] border-[#364f85]">
                Admin Dashboard Overview
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Real-time inventory and catalog metrics for Al Malik Groups UAE.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                  setPasswordError("");
                  setIsPasswordModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs shadow-xs transition cursor-pointer"
                title="Change Admin Account Password"
              >
                <FaKey className="text-amber-500" />
                <span>Change Password</span>
              </button>

              <Link
                to="/admin/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#364f85] text-white font-bold text-xs shadow hover:bg-[#2a4073] transition"
              >
                <FaPlus size={12} /> Go to Products Catalog
              </Link>
            </div>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {statCards.map((card, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl border ${card.bg} bg-white shadow-sm hover:shadow-md transition flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    {card.title}
                  </span>
                  <div className="p-2.5 rounded-xl bg-white shadow-sm border border-gray-100">
                    {card.icon}
                  </div>
                </div>

                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-3xl font-black text-gray-900">
                    {loading ? "..." : card.value}
                  </span>
                  {card.badge && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-gray-700 border border-gray-200 shadow-sm">
                      {card.badge}
                    </span>
                  )}
                </div>

                <Link
                  to={card.link}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#364f85] hover:underline pt-3 border-t border-gray-100"
                >
                  {card.linkText} <FaArrowRight size={10} />
                </Link>
              </div>
            ))}
          </div>

          {/* Recent Inventory Additions */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-gray-900">Recently Added Products</h2>
                <p className="text-xs text-gray-400">Latest products listed in catalog</p>
              </div>
              <Link
                to="/admin/products"
                className="text-xs font-bold text-[#364f85] hover:underline"
              >
                View All Products →
              </Link>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm text-gray-400 font-medium">Loading recent inventory...</div>
            ) : data.recentProducts.length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400 font-medium">No products found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-[11px] font-bold uppercase text-gray-400">
                      <th className="pb-3">Product</th>
                      <th className="pb-3">Brand</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Section</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {data.recentProducts.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50/60 transition">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images?.[0] || "https://placehold.co/100x100?text=No+Img"}
                              alt={p.productName}
                              className="w-10 h-10 object-contain rounded-lg border bg-white p-1"
                            />
                            <span className="font-bold text-gray-900 max-w-[200px] truncate block">
                              {p.productName}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 text-xs font-semibold text-gray-600">
                          {p.brand || "—"}
                        </td>
                        <td className="py-3.5 text-xs text-gray-600">
                          {p.categoryId?.name || "—"}
                        </td>
                        <td className="py-3.5 text-xs text-gray-600">
                          {p.sectionId?.name || "—"}
                        </td>
                        <td className="py-3.5 text-xs font-bold text-gray-900">
                          {p.price ? `AED ${p.price}` : "On Request"}
                        </td>
                        <td className="py-3.5 text-right font-bold text-xs">
                          {p.quantity > 5 ? (
                            <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                              {p.quantity} In Stock
                            </span>
                          ) : p.quantity > 0 ? (
                            <span className="text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                              {p.quantity} Low
                            </span>
                          ) : (
                            <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                              Out of Stock
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <FaKey className="text-base" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Change Admin Password</h3>
                  <p className="text-[11px] text-slate-300">Update your Al Malik admin credentials</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              {passwordError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
                  <FaExclamationTriangle className="text-rose-500 shrink-0 mt-0.5" />
                  <span>{passwordError}</span>
                </div>
              )}

              {/* Current Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Current Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  disabled={passwordUpdating}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordUpdating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2a4073] text-white text-xs font-bold shadow transition cursor-pointer disabled:opacity-50"
                >
                  {passwordUpdating ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <FaLock className="text-xs" />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
