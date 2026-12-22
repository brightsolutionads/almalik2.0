import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  BsArrowLeft,
  BsCheckCircleFill,
  BsTruck,
  BsHourglassSplit,
  BsBoxSeam,
  BsGeoAlt,
  BsTelephone,
  BsEnvelope,
  BsCreditCard,
  BsShieldCheck,
  BsClockHistory,
  BsBuilding,
  BsChatLeftText,
  BsChevronRight,
  BsArrowRepeat,
  BsXCircle,
  BsXCircleFill,
  BsExclamationTriangleFill,
  BsX,
} from "react-icons/bs";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { getStatusBadge } from "./MyOrders";
import useWebSocketEvent from "../../utils/useWebSocket";
export default function OrderDetail() {
  const { id } = useParams();
  const { token } = useAuth();
  const { fetchCart, setIsDrawerOpen } = useCart();
  const { config, getWhatsAppLink } = useSiteConfig();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reordering, setReordering] = useState(false);

  // Cancellation Modal State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);

  const fetchOrderDetail = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load order invoice");
      }
      setOrder(data.order);
    } catch (err) {
      setError(err.message || "Order not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [id, token]);

  // ── REAL-TIME WEBSOCKET LISTENER FOR THIS ORDER ──
  useWebSocketEvent(["ORDER_UPDATED", "ORDER_DELETED"], (data, fullMsg) => {
    if (fullMsg.type === "ORDER_UPDATED" && data) {
      if (
        data._id === id ||
        data.orderNumber === id ||
        (order && (order._id === data._id || order.orderNumber === data.orderNumber))
      ) {
        setOrder((prev) => ({ ...prev, ...data }));
      }
    } else if (fullMsg.type === "ORDER_DELETED" && data) {
      if (
        data.id === id ||
        data.orderNumber === id ||
        (order && (order._id === data.id || order.orderNumber === data.orderNumber))
      ) {
        setError("This order has been permanently deleted by the store administration.");
      }
    }
  });

  // Reorder Handler
  const handleReorder = async () => {
    if (!order) return;
    try {
      setReordering(true);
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
      toast.success(`Items from ${order.orderNumber} added to your cart!`);
      setIsDrawerOpen(true);
    } catch (err) {
      toast.error(err.message || "Failed to reorder");
    } finally {
      setReordering(false);
    }
  };

  // Submit Cancel Request
  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!order) return;
    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancellation");
      return;
    }

    try {
      setCancelLoading(true);
      const res = await fetch(`/api/orders/${order._id}/cancel-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason: cancelReason }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit cancellation request");
      }

      toast.success("Cancellation request submitted! Email alert sent to sales team.");
      setShowCancelModal(false);
      fetchOrderDetail();
    } catch (err) {
      toast.error(err.message || "Could not submit cancellation");
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-slate-50/50 flex flex-col items-center justify-center gap-3">
        <span className="w-8 h-8 border-3 border-[#364f85]/30 border-t-[#364f85] rounded-full animate-spin"></span>
        <p className="text-xs text-slate-500 font-medium">Loading official order invoice...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[70vh] bg-slate-50/50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs max-w-md w-full text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <BsBoxSeam size={24} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Order Not Found</h2>
          <p className="text-xs text-slate-500">{error || "We could not find the requested order."}</p>
          <Link
            to="/my-orders"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#364f85] text-white text-xs font-bold transition-all shadow-sm"
          >
            <BsArrowLeft /> Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const badge = getStatusBadge(order.status, order.cancellation);
  const orderDate = new Date(order.createdAt).toLocaleDateString("en-AE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const orderTime = new Date(order.createdAt).toLocaleTimeString("en-AE", {
    hour: "2-digit",
    minute: "2-digit",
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

  // Tracking timeline steps
  const steps = [
    { key: "Placed", label: "Order Placed", desc: "Order confirmed & inventory allocated", icon: <BsBoxSeam size={16} /> },
    { key: "Processing", label: "Processing", desc: "Packed at Al Malik central warehouse", icon: <BsHourglassSplit size={16} /> },
    { key: "Shipped", label: "Out for Delivery", desc: "Dispatched with UAE courier", icon: <BsTruck size={16} /> },
    { key: "Delivered", label: "Delivered", desc: "Delivered to customer address", icon: <BsCheckCircleFill size={16} /> },
  ];

  const statusOrder = ["Placed", "Processing", "Shipped", "Delivered"];
  const currentStepIndex = statusOrder.indexOf(order.status);

  const isDispatched = order.status === "Shipped" || order.status === "Delivered";
  const isCancelled = order.status === "Cancelled" || order.status === "Refunded";
  const isCancelPending =
    !isCancelled && order.cancellation?.requested && order.cancellation?.status === "Pending";
  const canCancel = !isDispatched && !isCancelled && !isCancelPending;

  const quickReasons = [
    "Ordered wrong item or quantity",
    "Need to change delivery address",
    "Found an alternative / Changed mind",
    "Delivery timeframe too long",
  ];

  return (
    <div className="bg-slate-50/50 min-h-screen pb-20 print:bg-white print:pb-0">
      {/* ── BREADCRUMB & HEADER BAR (HIDDEN IN PRINT) ── */}
      <div className="border-b border-slate-200/80 bg-white print:hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <nav className="flex items-center gap-2 text-xs text-slate-400">
                <Link to="/" className="hover:text-[#364f85] transition-colors">
                  Home
                </Link>
                <BsChevronRight size={10} />
                <Link to="/my-orders" className="hover:text-[#364f85] transition-colors">
                  My Orders
                </Link>
              </nav>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
                <span>Order Invoice</span>
                <span className="font-mono text-base font-bold text-[#364f85] bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                  {order.orderNumber}
                </span>
              </h1>
            </div>

            {/* Action Buttons (Aligned inside header container) */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Reorder Button */}
              <button
                type="button"
                onClick={handleReorder}
                disabled={reordering}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#364f85] text-xs font-bold border border-blue-200 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
              >
                <BsArrowRepeat className={reordering ? "animate-spin" : ""} size={13} />
                <span>Reorder Items</span>
              </button>

              {/* Request Cancel Button (Only if NOT dispatched) */}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-all cursor-pointer shadow-2xs"
                >
                  <BsXCircle size={13} />
                  <span>Request Cancel</span>
                </button>
              )}

              {/* All Orders Button */}
              <Link
                to="/my-orders"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold transition-all shadow-sm"
              >
                <BsArrowLeft size={13} />
                <span>All Orders</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 space-y-6">

        {/* ── CANCELLATION NOTICE BANNER (ONLY IF ORDER STILL ACTIVE) ── */}
        {!isCancelled && order.status !== "Delivered" && order.status !== "Refunded" && order.cancellation?.status === "Pending" && (
          <div className="p-4 rounded-2xl border flex items-start gap-3 text-xs bg-amber-50 border-amber-200 text-amber-900 shadow-xs">
            <BsExclamationTriangleFill className="text-base shrink-0 mt-0.5 text-amber-600 animate-pulse" />
            <div className="space-y-1">
              <p className="font-bold">Cancellation Request Under Review</p>
              <p className="opacity-90">
                <strong>Your Reason:</strong> {order.cancellation.reason}
              </p>
            </div>
          </div>
        )}

        {!isCancelled && order.status !== "Delivered" && order.status !== "Refunded" && order.cancellation?.status === "Rejected" && (
          <div className="p-4 rounded-2xl border flex items-center gap-3 text-xs bg-slate-50 border-slate-200 text-slate-700 shadow-xs">
            <BsExclamationTriangleFill className="text-base shrink-0 text-red-500" />
            <p className="font-bold text-red-600">
              {order.cancellation.adminNote || "Cancellation request could not be approved."}
            </p>
          </div>
        )}

        {order.status === "Cancelled" && (
          <div className="p-4 rounded-2xl border flex items-start gap-3 text-xs bg-rose-50 border-rose-200 text-rose-900 shadow-xs">
            <BsXCircleFill className="text-base shrink-0 mt-0.5 text-rose-600" />
            <div className="space-y-1">
              <p className="font-bold">Order Cancelled</p>
              <p className="opacity-90">
                This order has been cancelled and items returned to store inventory.
                {order.cancellation?.adminNote ? ` (${order.cancellation.adminNote})` : ""}
              </p>
            </div>
          </div>
        )}

        {/* ── REFUND CONFIRMATION BANNER ── */}
        {(order.status === "Refunded" || order.payment?.status === "Refunded") && (
          <div className="p-4 sm:p-5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-start gap-3 shadow-xs">
            <BsShieldCheck size={20} className="shrink-0 text-teal-600 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-sm text-teal-950">
                Amount Refunded: AED {(order.payment?.refund?.amount || order.pricing?.grandTotal || 0).toFixed(2)}
              </p>
              <p className="text-teal-800 leading-relaxed">
                A full refund has been credited back to your original payment card. Depending on your bank's processing timeline, the amount will reflect in your account within <strong>3 to 5 business days</strong>.
              </p>
              {order.payment?.refund?.transactionId && (
                <p className="text-[11px] text-teal-700 font-mono pt-1">
                  Refund Reference: {order.payment.refund.transactionId}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── 1. VISUAL PROGRESS TRACKING TIMELINE ── */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                Shipment Tracking
              </span>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Delivery Progress
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 shadow-2xs ${badge.bg}`}
              >
                {badge.icon}
                <span>{order.status === "Refunded" && refundDate ? `Refunded on ${refundDate}` : badge.label}</span>
              </span>
            </div>
          </div>

          {/* Stepper Steps */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {steps.map((step, idx) => {
              const isCompleted = currentStepIndex >= idx;
              const isCurrent = currentStepIndex === idx;

              return (
                <div key={step.key} className="flex flex-row md:flex-col items-start md:items-center gap-3 relative">
                  {/* Step Icon Badge */}
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border-2 transition-all ${isCompleted
                        ? "bg-[#364f85] border-[#364f85] text-white shadow-md shadow-[#364f85]/20"
                        : "bg-slate-50 border-slate-200 text-slate-400"
                      }`}
                  >
                    {isCompleted ? <BsCheckCircleFill size={18} /> : step.icon}
                  </div>

                  {/* Step Text */}
                  <div className="md:text-center min-w-0">
                    <p
                      className={`text-xs font-bold tracking-tight ${isCurrent
                          ? "text-[#364f85]"
                          : isCompleted
                            ? "text-slate-900"
                            : "text-slate-400"
                        }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Timeline Notes Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
            {order.status === "Delivered" ? (
              <span className="flex items-center gap-2 text-emerald-700 font-bold">
                <BsCheckCircleFill className="text-emerald-600 shrink-0" />
                <span>
                  Delivered successfully to {order.shippingAddress?.emirate || "destination"}
                </span>
              </span>
            ) : order.status === "Refunded" ? (
              <span className="flex items-center gap-2 text-teal-700 font-bold">
                <BsCheckCircleFill className="text-teal-600 shrink-0" />
                <span>Refund completed</span>
              </span>
            ) : order.status === "Cancelled" ? (
              <span className="flex items-center gap-2 text-rose-700 font-bold">
                <BsXCircleFill className="text-rose-600 shrink-0" />
                <span>Order cancelled</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <BsClockHistory className="text-[#364f85] shrink-0" />
                <span>
                  Estimated UAE Delivery: <strong>1 – 2 Business Days</strong> to{" "}
                  {order.shippingAddress?.emirate}
                </span>
              </span>
            )}
            {order.tracking?.trackingNumber && (
              <span className="font-mono text-xs text-[#364f85] font-bold">
                AWB: {order.tracking.trackingNumber} ({order.tracking.courier})
              </span>
            )}
          </div>
        </div>

        {/* ── 2. OFFICIAL TAX INVOICE CARD ── */}
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xs space-y-8">

          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Al Malik Group
                </span>
                <span className="text-[10px] uppercase font-bold text-[#364f85] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                  Tax Invoice
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Official Stationery & Office Supplies Trading L.L.C
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                United Arab Emirates • TRN: 100234891200003
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Invoice Details
              </span>
              <p className="text-sm font-black text-slate-900 font-mono">
                {order.orderNumber}
              </p>
              <p className="text-xs text-slate-500">
                Issued: {orderDate} at {orderTime}
              </p>
              <span className={`inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${order.status === "Refunded"
                  ? "text-teal-800 bg-teal-50 border-teal-200"
                  : order.status === "Cancelled"
                    ? "text-rose-700 bg-rose-50 border-rose-200"
                    : "text-emerald-700 bg-emerald-50 border-emerald-200"
                }`}>
                Payment Status: {order.status === "Refunded" ? "Refunded" : order.status === "Cancelled" ? "Cancelled" : order.payment?.status || "Paid"}
              </span>
            </div>
          </div>

          {/* Recipient & Shipping Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 text-xs">
            {/* Delivery Address */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block flex items-center gap-1.5">
                <BsGeoAlt className="text-[#364f85]" /> Shipping Destination
              </span>
              <p className="font-bold text-slate-900">
                {order.shippingAddress?.fullName}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {order.shippingAddress?.buildingName && `${order.shippingAddress.buildingName}, `}
                {order.shippingAddress?.flatNo && `Flat ${order.shippingAddress.flatNo}, `}
                {order.shippingAddress?.area}
              </p>
              <p className="font-semibold text-slate-800">
                {order.shippingAddress?.emirate}, United Arab Emirates
              </p>
              {order.shippingAddress?.landmark && (
                <p className="text-[11px] text-slate-500 italic">
                  Near: {order.shippingAddress.landmark}
                </p>
              )}
            </div>

            {/* Customer Contact */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block flex items-center gap-1.5">
                <BsTelephone className="text-[#364f85]" /> Customer Contact
              </span>
              <p className="font-bold text-slate-900">{order.customer?.fullName}</p>
              <p className="text-slate-600">{order.customer?.email}</p>
              <p className="font-semibold text-slate-800">{order.customer?.phone}</p>
            </div>

            {/* Payment Method Details */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block flex items-center gap-1.5">
                <BsCreditCard className="text-[#364f85]" /> Payment Details
              </span>
              <p className="font-bold text-slate-900">
                Credit / Debit Card (Trial Mode)
              </p>
              <p className="text-slate-600 font-mono text-[11px]">
                {order.payment?.transactionId || "TXN-TEST-VERIFIED"}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                <BsShieldCheck /> Authenticated & Confirmed
              </span>
            </div>
          </div>

          {/* Delivery Notes (if provided) */}
          {order.deliveryNotes && (
            <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/70 flex items-start gap-2.5 text-xs text-amber-900">
              <BsChatLeftText className="text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Delivery Instructions:</strong>
                <span>{order.deliveryNotes}</span>
              </div>
            </div>
          )}

          {/* ── 3. ITEMIZED ITEMS TABLE ── */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-2">Item Description</th>
                  <th className="py-3 px-2 text-center">Qty</th>
                  <th className="py-3 px-2 text-right">Unit Price</th>
                  <th className="py-3 px-2 text-right">Total (AED)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items?.map((item, idx) => (
                  <tr key={idx} className="group">
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0 overflow-hidden flex items-center justify-center">
                          <img
                            src={item.image || "https://placehold.co/100x100?text=Item"}
                            alt={item.productName}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-snug">
                            {item.productName}
                          </p>
                          {item.brand && (
                            <span className="text-[11px] font-semibold text-slate-400">
                              Brand: {item.brand}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-center font-bold text-slate-800">
                      {item.quantity}
                    </td>
                    <td className="py-4 px-2 text-right text-slate-600">
                      AED {Number(item.price).toFixed(2)}
                    </td>
                    <td className="py-4 px-2 text-right font-bold text-slate-900">
                      AED {Number(item.total).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── 4. FINANCIAL BREAKDOWN & TOTALS ── */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
            <div className="text-xs text-slate-500 max-w-sm space-y-1">
              <p className="font-semibold text-slate-700">Thank you for your order with Al Malik!</p>
              <p className="text-[11px] leading-relaxed">
                For any order enquiries, please contact{" "}
                <a
                  href={`mailto:${config.supportEmail || config.email || "support@almalik.ae"}`}
                  className="font-bold text-[#364f85] hover:underline"
                >
                  {config.supportEmail || config.email || "support@almalik.ae"}
                </a>
                {config.phone && (
                  <>
                    {" "}or call{" "}
                    <a
                      href={`tel:${(config.phone || "").replace(/[^0-9+]/g, "")}`}
                      className="font-bold text-[#364f85] hover:underline"
                    >
                      {config.phone}
                    </a>
                  </>
                )}
                {config.whatsapp && (
                  <>
                    {" "}or WhatsApp{" "}
                    <a
                      href={getWhatsAppLink ? getWhatsAppLink(`Hello! I need assistance with order #${order.orderNumber}`) : `https://wa.me/${config.whatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-600 hover:underline"
                    >
                      {config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`}
                    </a>
                  </>
                )}
                .
              </p>
            </div>

            <div className="w-full sm:w-72 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  AED {Number(order.pricing?.subtotal || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Shipping ({order.shippingAddress?.emirate})</span>
                {order.pricing?.shippingFee === 0 ? (
                  <span className="font-bold text-emerald-600">FREE Delivery</span>
                ) : (
                  <span className="font-semibold text-slate-900">
                    AED {Number(order.pricing?.shippingFee || 0).toFixed(2)}
                  </span>
                )}
              </div>

              <div className="flex justify-between text-slate-600">
                <span>5% UAE VAT</span>
                <span className="font-semibold text-slate-900">
                  AED {Number(order.pricing?.vat || 0).toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-sm font-black text-slate-900">Grand Total</span>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#364f85] mr-1">AED</span>
                  <span className="text-2xl font-black text-slate-900">
                    {Number(order.pricing?.grandTotal || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ── REQUEST CANCELLATION MODAL ── */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="bg-rose-600 p-5 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <BsExclamationTriangleFill />
                  Request Order Cancellation
                </h3>
                <p className="text-xs text-rose-100 mt-0.5">
                  Order #{order.orderNumber} • Total: AED {order.pricing?.grandTotal.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
              >
                <BsX size={20} />
              </button>
            </div>

            <form onSubmit={handleCancelSubmit} className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                You can request cancellation because your order is still being processed and <strong>has not been dispatched</strong>. Please tell us why you would like to cancel:
              </p>

              {/* Quick Select Reason Tags */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Quick Select Reason
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickReasons.map((r, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCancelReason(r)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border text-left transition ${cancelReason === r
                          ? "bg-rose-50 text-rose-700 border-rose-300 font-bold"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reason Notes Textarea */}
              <div>
                <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Reason Notes *
                </label>
                <textarea
                  rows="3"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Explain why you wish to cancel this order..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 leading-snug">
                Submitting this request will instantly notify our sales team. Once reviewed and approved by an administrator, your reserved items will be returned to stock and you will receive a confirmation email.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelLoading}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  {cancelLoading ? "Submitting..." : "Submit Cancellation Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
