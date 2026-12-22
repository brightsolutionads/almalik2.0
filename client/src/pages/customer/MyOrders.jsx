import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  BsBoxSeam,
  BsSearch,
  BsChevronRight,
  BsClockHistory,
  BsArrowLeft,
  BsCheckCircleFill,
  BsTruck,
  BsHourglassSplit,
  BsXCircleFill,
  BsArrowRepeat,
  BsX,
  BsChevronLeft,
} from "react-icons/bs";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import useWebSocketEvent from "../../utils/useWebSocket";

export const getStatusBadge = (status, cancellation) => {
  if (
    status !== "Cancelled" &&
    status !== "Refunded" &&
    status !== "Delivered" &&
    cancellation?.requested &&
    cancellation?.status === "Pending"
  ) {
    return {
      bg: "bg-amber-50 text-amber-800 border-amber-300",
      icon: null,
      label: "Cancel Pending",
    };
  }

  switch (status) {
    case "Placed":
      return {
        bg: "bg-blue-50 text-blue-700 border-blue-200",
        icon: null,
        label: "Placed",
      };
    case "Processing":
      return {
        bg: "bg-amber-50 text-amber-700 border-amber-200",
        icon: null,
        label: "Processing",
      };
    case "Shipped":
      return {
        bg: "bg-purple-50 text-purple-700 border-purple-200",
        icon: null,
        label: "Shipped",
      };
    case "Delivered":
      return {
        bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        icon: <BsCheckCircleFill className="shrink-0 text-emerald-600 text-[10px]" />,
        label: "Delivered",
      };
    case "Cancelled":
      return {
        bg: "bg-rose-50 text-rose-700 border-rose-200",
        icon: <BsXCircleFill className="shrink-0 text-rose-600 text-[10px]" />,
        label: "Cancelled",
      };
    case "Refunded":
      return {
        bg: "bg-teal-50 text-teal-800 border-teal-300",
        icon: <BsArrowRepeat className="shrink-0 text-teal-600 text-xs" />,
        label: "Refunded",
      };
    default:
      return {
        bg: "bg-slate-50 text-slate-700 border-slate-200",
        icon: null,
        label: status || "Pending",
      };
  }
};

export default function MyOrders() {
  const { token } = useAuth();
  const { fetchCart, setIsDrawerOpen } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [reorderingId, setReorderingId] = useState(null);

  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [limit, setLimit] = useState(5);

  const fetchOrders = async (
    targetPage = page,
    targetLimit = limit,
    targetStatus = statusFilter,
    targetSearch = searchQuery
  ) => {
    if (!token) return;
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (targetStatus && targetStatus !== "All") params.append("status", targetStatus);
      if (targetSearch.trim()) params.append("search", targetSearch.trim());
      params.append("page", targetPage);
      params.append("limit", targetLimit);

      const res = await fetch(`/api/orders/my-orders?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
        setTotalOrders(data.total || 0);
      } else {
        setOrders([]);
        setTotalPages(1);
        setTotalOrders(0);
      }
    } catch (err) {
      console.error("Fetch orders error:", err);
      setOrders([]);
      setTotalPages(1);
      setTotalOrders(0);
    } finally {
      setLoading(false);
    }
  };

  // Live on-type debounced search & filter
  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(() => {
      setPage(1);
      fetchOrders(1, limit, statusFilter, searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [token, statusFilter, limit, searchQuery]);

  const handleLimitChange = (newLimit) => {
    const lim = Number(newLimit);
    setLimit(lim);
    setPage(1);
    fetchOrders(1, lim, statusFilter, searchQuery);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
    fetchOrders(newPage, limit, statusFilter, searchQuery);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Real-time WebSocket listener
  useWebSocketEvent(["ORDER_UPDATED", "ORDER_CREATED", "ORDER_DELETED"], (data, fullMsg) => {
    if (fullMsg.type === "ORDER_UPDATED" && data) {
      setOrders((prev) => {
        const idx = prev.findIndex(
          (o) => o._id === data._id || o.orderNumber === data.orderNumber
        );
        if (idx !== -1) {
          if (statusFilter !== "All" && data.status !== statusFilter) {
            fetchOrders(page, limit, statusFilter, searchQuery);
            return prev.filter(
              (o) => o._id !== data._id && o.orderNumber !== data.orderNumber
            );
          }
          const updated = [...prev];
          updated[idx] = { ...updated[idx], ...data };
          return updated;
        } else if (statusFilter === "All" || statusFilter === data.status) {
          fetchOrders(page, limit, statusFilter, searchQuery);
          return prev;
        }
        return prev;
      });
    } else if (fullMsg.type === "ORDER_DELETED" && data) {
      setOrders((prev) =>
        prev.filter((o) => o._id !== data.id && o.orderNumber !== data.orderNumber)
      );
      setTotalOrders((prev) => Math.max(0, prev - 1));
    } else if (fullMsg.type === "ORDER_CREATED") {
      fetchOrders(1, limit, statusFilter, searchQuery);
    }
  });

  // Reorder Handler
  const handleReorder = async (order) => {
    try {
      setReorderingId(order._id);
      const res = await fetch(`/api/cart/reorder/${order._id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to reorder items");
      }

      await fetchCart();
      toast.success(`Items from ${order.orderNumber} added to cart!`);
      setIsDrawerOpen(true);
    } catch (err) {
      toast.error(err.message || "Failed to reorder");
    } finally {
      setReorderingId(null);
    }
  };

  return (
    <div className="bg-slate-50 pb-12">
      {/* ── HEADER ── */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="container mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <BsBoxSeam className="text-[#364f85]" />
              My Orders
            </h1>
            {totalOrders > 0 && (
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {totalOrders}
              </span>
            )}
          </div>

          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#364f85] px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all"
          >
            <BsArrowLeft size={12} /> Back
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 pt-3.5 space-y-3">
        {/* ── SEARCH & STATUS FILTER ── */}
        <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center gap-2.5">
          {/* Live Search Input (Auto searches on type, no button needed) */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order #, product name, or SKU..."
              className="w-full pl-8 pr-7 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
            />
            <BsSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Clear"
              >
                <BsX size={16} />
              </button>
            )}
          </div>

          {/* Status Filter Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-32 sm:w-40 px-3 py-2 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-700 focus:outline-none focus:border-[#364f85] cursor-pointer shrink-0"
          >
            <option value="All">All Status</option>
            <option value="Placed">Placed</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        {/* ── ORDERS LIST ── */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <span className="w-6 h-6 border-2 border-[#364f85]/30 border-t-[#364f85] rounded-full animate-spin"></span>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-2xs text-center max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#364f85] flex items-center justify-center mx-auto">
              <BsBoxSeam size={22} />
            </div>
            <h2 className="text-base font-bold text-slate-900">No Orders Found</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {statusFilter !== "All"
                ? `No orders matching status "${statusFilter}".`
                : searchQuery
                  ? `No orders matching "${searchQuery}".`
                  : "You haven't placed any orders yet."}
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white text-xs sm:text-sm font-bold transition shadow-xs"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {orders.map((order) => {
              const badge = getStatusBadge(order.status, order.cancellation);
              const orderDate = new Date(order.createdAt).toLocaleDateString("en-AE", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });

              const refundDate =
                order.status === "Refunded"
                  ? new Date(
                      order.payment?.refund?.refundedAt ||
                      order.statusTimeline?.find((t) => t.status === "Refunded")?.timestamp ||
                      order.updatedAt ||
                      order.createdAt
                    ).toLocaleDateString("en-AE", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : null;

              const firstItem = order.items?.[0] || {};
              const otherItemsCount = (order.items?.length || 1) - 1;

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:border-[#364f85]/40 hover:shadow-xs transition-all p-3 sm:p-3.5 flex flex-col justify-between"
                >
                  {/* Top Bar: Status + Order # + Total */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2 min-w-0">
                      
                       <Link
                        to={`/my-orders/${order._id}`}
                        className="font-mono text-xs font-bold text-[#364f85] hover:underline truncate"
                      >
                        #{order.orderNumber}
                      </Link>
                      
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 shrink-0 ${badge.bg}`}
                      >
                        {badge.icon}
                        <span>{order.status === "Refunded" && refundDate ? `Refunded on ${refundDate}` : badge.label}</span>
                      </span>
                     
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs sm:text-sm font-black text-slate-900">
                        AED {Number(order.pricing?.grandTotal || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Body: Thumbnail + Info + Inline Action Buttons */}
                  <div className="pt-2.5 flex items-center gap-3">
                    {/* Fixed 68px Thumbnail */}
                    <Link
                      to={`/my-orders/${order._id}`}
                      className="w-[68px] h-[68px] min-w-[68px] max-w-[68px] min-h-[68px] max-h-[68px] rounded-xl bg-slate-50 border border-slate-200 p-1 shrink-0 flex items-center justify-center overflow-hidden hover:border-[#364f85] transition"
                    >
                      <img
                        src={firstItem.image || "https://placehold.co/120x120?text=Item"}
                        alt={firstItem.productName || "Product"}
                        className="w-full h-full max-w-full max-h-full object-contain"
                        loading="lazy"
                      />
                    </Link>

                    {/* Details & Actions */}
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/my-orders/${order._id}`}
                        className="text-xs sm:text-sm font-bold text-slate-900 hover:text-[#364f85] transition-colors truncate block leading-snug"
                        title={firstItem.productName || "Product"}
                      >
                        {firstItem.productName || "Order Item"}
                      </Link>

                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500">
                        <span>Qty: <strong className="text-slate-700">{firstItem.quantity || 1}</strong></span>
                        <span className="text-slate-300">•</span>
                        <span>{orderDate}</span>
                        {order.shippingAddress?.emirate && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-600">{order.shippingAddress.emirate}</span>
                          </>
                        )}
                        {otherItemsCount > 0 && (
                          <span className="text-[#364f85] font-bold">
                            (+{otherItemsCount} more)
                          </span>
                        )}
                      </div>

                      {/* Integrated Action Buttons */}
                      <div className="mt-2 flex items-center gap-2">
                        <Link
                          to={`/my-orders/${order._id}`}
                          className="py-1 px-3 rounded-lg bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold transition shadow-2xs inline-flex items-center gap-1"
                        >
                          <span>View Details</span>
                          <BsChevronRight size={9} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          disabled={reorderingId === order._id}
                          className="py-1 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <BsArrowRepeat
                            className={reorderingId === order._id ? "animate-spin" : ""}
                            size={11}
                          />
                          <span>Buy again</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── BACKEND PAGINATION BAR ── */}
        {!loading && totalOrders > 0 && (
          <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 text-xs mt-3.5">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>
                <strong>{(page - 1) * limit + 1}</strong>-
                <strong>{Math.min(page * limit, totalOrders)}</strong> of{" "}
                <strong>{totalOrders}</strong> orders
              </span>
              <div className="flex items-center gap-1">
                <span>Per page:</span>
                <select
                  value={limit}
                  onChange={(e) => handleLimitChange(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-700 cursor-pointer focus:outline-none focus:border-[#364f85]"
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              >
                <BsChevronLeft size={10} /> Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                if (totalPages > 5 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) {
                  return null;
                }
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePageChange(p)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                      page === p
                        ? "bg-[#364f85] text-white shadow-xs"
                        : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
              >
                Next <BsChevronRight size={10} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
