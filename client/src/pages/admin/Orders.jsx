import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaClipboardList,
  FaSearch,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaSpinner,
  FaTimesCircle,
  FaEye,
  FaEdit,
  FaTimes,
  FaPrint,
  FaSync,
  FaPhoneAlt,
  FaEnvelope,
  FaExclamationTriangle,
  FaUndo,
  FaBan,
  FaTrash,
  FaStickyNote,
  FaChevronLeft,
  FaChevronRight,
  FaFileExcel,
  FaDownload,
  FaCalendarAlt,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { handleAuthError } from "../../utils/authHandler";
import useWebSocketEvent from "../../utils/useWebSocket";

export default function AdminOrders() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusCounts, setStatusCounts] = useState({
    All: 0,
    Placed: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
    Refunded: 0,
  });

  // Pagination States
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [limit, setLimit] = useState(15);

  // Modal States
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [cancellingLoading, setCancellingLoading] = useState(false);
  const [refunding, setRefunding] = useState(false);

  // Refund Form State
  const [refundForm, setRefundForm] = useState({
    amount: 0,
    transactionId: "",
    adminNote: "",
  });

  // Delete Modal States
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [restoreStockOnDelete, setRestoreStockOnDelete] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // In-Modal Confirmation Steps for Irreversible Actions
  const [confirmDeliveryStep, setConfirmDeliveryStep] = useState(false);
  const [confirmRefundStep, setConfirmRefundStep] = useState(false);

  // Form State for Status & Tracking Update
  const [updateForm, setUpdateForm] = useState({
    status: "Processing",
    courier: "Al Malik Express",
    trackingNumber: "",
    trackingUrl: "",
    note: "",
  });

  // Admin Cancellation Form State
  const [adminCancelNote, setAdminCancelNote] = useState("");

  // Export to Excel / CSV States
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportFilter, setExportFilter] = useState({
    preset: "all",
    startDate: "",
    endDate: "",
    status: "All",
  });

  const handleExportPresetChange = (preset) => {
    const today = new Date();
    let start = "";
    let end = today.toISOString().slice(0, 10);

    if (preset === "today") {
      start = end;
    } else if (preset === "7days") {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().slice(0, 10);
    } else if (preset === "thisMonth") {
      const d = new Date(today.getFullYear(), today.getMonth(), 1);
      start = d.toISOString().slice(0, 10);
    } else if (preset === "lastMonth") {
      const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const last = new Date(today.getFullYear(), today.getMonth(), 0);
      start = first.toISOString().slice(0, 10);
      end = last.toISOString().slice(0, 10);
    } else if (preset === "all") {
      start = "";
      end = "";
    }

    setExportFilter((prev) => ({
      ...prev,
      preset,
      startDate: start,
      endDate: end,
    }));
  };

  const generateOrdersCsv = (ordersList) => {
    const headers = [
      "Order Number",
      "Order Date",
      "Order Status",
      "Customer Name",
      "Customer Phone",
      "Customer Email",
      "Emirate",
      "Area / Street",
      "Building / Flat",
      "Items Count",
      "Items Detail",
      "Subtotal (AED)",
      "Shipping Fee (AED)",
      "5% UAE VAT (AED)",
      "Grand Total (AED)",
      "Payment Method",
      "Payment Status",
      "Transaction ID",
      "Courier Partner",
      "Waybill / AWB #",
      "Customer Delivery Notes",
      "Refund Amount (AED)",
      "Refund Reference",
      "Refund Date",
    ];

    const escapeCsv = (val) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = ordersList.map((order) => {
      const orderDate = new Date(order.createdAt).toLocaleDateString("en-AE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });

      const itemsDetail = (order.items || [])
        .map((it) => `${it.productName} (Qty: ${it.quantity} @ AED ${it.price})`)
        .join("; ");

      const totalItemsCount = (order.items || []).reduce((acc, it) => acc + (it.quantity || 1), 0);

      const refundDate = order.payment?.refund?.refundedAt
        ? new Date(order.payment.refund.refundedAt).toLocaleDateString("en-AE")
        : "";

      return [
        escapeCsv(order.orderNumber),
        escapeCsv(orderDate),
        escapeCsv(order.status),
        escapeCsv(order.customer?.fullName || order.shippingAddress?.fullName),
        escapeCsv(order.customer?.phone || order.shippingAddress?.phone),
        escapeCsv(order.customer?.email),
        escapeCsv(order.shippingAddress?.emirate),
        escapeCsv(order.shippingAddress?.area),
        escapeCsv(
          `${order.shippingAddress?.buildingName || ""} ${
            order.shippingAddress?.flatNo ? "Flat " + order.shippingAddress.flatNo : ""
          }`.trim()
        ),
        totalItemsCount,
        escapeCsv(itemsDetail),
        Number(order.pricing?.subtotal || 0).toFixed(2),
        Number(order.pricing?.shippingFee || 0).toFixed(2),
        Number(order.pricing?.vat || 0).toFixed(2),
        Number(order.pricing?.grandTotal || 0).toFixed(2),
        escapeCsv(order.payment?.method || "Card"),
        escapeCsv(order.payment?.status || "Paid"),
        escapeCsv(order.payment?.transactionId || "-"),
        escapeCsv(order.tracking?.courier || "Al Malik Express"),
        escapeCsv(order.tracking?.trackingNumber || "-"),
        escapeCsv(order.deliveryNotes || ""),
        Number(order.payment?.refund?.amount || 0).toFixed(2),
        escapeCsv(order.payment?.refund?.transactionId || ""),
        escapeCsv(refundDate),
      ].join(",");
    });

    return "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  };

  const handleExportOrders = async () => {
    try {
      setExporting(true);
      const params = new URLSearchParams();
      if (exportFilter.status && exportFilter.status !== "All") {
        params.append("status", exportFilter.status);
      }
      if (exportFilter.startDate) {
        params.append("startDate", exportFilter.startDate);
      }
      if (exportFilter.endDate) {
        params.append("endDate", exportFilter.endDate);
      }

      const res = await fetch(`/api/orders/admin/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to export orders");

      if (!data.orders || data.orders.length === 0) {
        toast.error("No orders found matching the selected export date range/status.");
        return;
      }

      const csvContent = generateOrdersCsv(data.orders);
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateTag = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.setAttribute("download", `AlMalik_Orders_Export_${dateTag}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${data.orders.length} orders to Excel successfully!`);
      setShowExportModal(false);
    } catch (err) {
      toast.error(err.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const fetchOrders = async (targetPage = page, targetLimit = limit) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "All") params.append("status", statusFilter);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());
      params.append("page", targetPage);
      params.append("limit", targetLimit);

      const res = await fetch(`/api/orders/admin/all?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthError(res, navigate)) return;

      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
        setTotalOrders(data.total || 0);
        if (data.statusCounts) {
          setStatusCounts(data.statusCounts);
        }
      } else {
        setOrders([]);
        setTotalPages(1);
        setTotalOrders(0);
      }
    } catch (err) {
      console.error("Admin fetch orders error:", err);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchOrders(1, limit);
  }, [statusFilter, token]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
    fetchOrders(newPage, limit);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLimitChange = (newLimit) => {
    const lim = Number(newLimit);
    setLimit(lim);
    setPage(1);
    fetchOrders(1, lim);
  };

  // ── REAL-TIME WEBSOCKET LISTENER FOR ADMIN ORDERS ──
  useWebSocketEvent(["ORDER_UPDATED", "ORDER_CREATED", "ORDER_DELETED"], (data, fullMsg) => {
    if (fullMsg.type === "ORDER_UPDATED" && data) {
      setOrders((prev) => {
        const idx = prev.findIndex((o) => o._id === data._id);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], ...data };
          return next;
        }
        return prev;
      });
      setSelectedOrder((prev) => (prev && prev._id === data._id ? { ...prev, ...data } : prev));
      // Refresh to keep status filter counters and list in sync
      fetchOrders(page, limit);
    } else if (fullMsg.type === "ORDER_DELETED" && data) {
      setOrders((prev) => prev.filter((o) => o._id !== data.id));
      setSelectedOrder((prev) => (prev && prev._id === data.id ? null : prev));
      fetchOrders(page, limit);
    } else if (fullMsg.type === "ORDER_CREATED") {
      fetchOrders(1, limit);
    }
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders(1, limit);
  };

  // Open Status & Tracking Modal
  const openStatusModal = (order) => {
    setSelectedOrder(order);
    setConfirmDeliveryStep(false);
    setUpdateForm({
      status: order.status,
      courier: order.tracking?.courier || "Al Malik Express",
      trackingNumber: order.tracking?.trackingNumber || "",
      trackingUrl: order.tracking?.trackingUrl || "",
      note: "",
    });
    setShowStatusModal(true);
  };

  // Open Detail Invoice Modal
  const openDetailModal = (order) => {
    setSelectedOrder(order);
    setShowDetailModal(true);
  };

  // Open Cancellation Review Modal
  const openCancelModal = (order) => {
    setSelectedOrder(order);
    setAdminCancelNote("");
    setShowCancelModal(true);
  };

  // Open Refund Modal
  const openRefundModal = (order) => {
    setSelectedOrder(order);
    setConfirmRefundStep(false);
    setRefundForm({
      amount: order.pricing?.grandTotal || 0,
      transactionId: order.payment?.refund?.transactionId || `RFND-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      adminNote: "Full amount refunded to customer card.",
    });
    setShowRefundModal(true);
  };

  // Execute Save Status & Courier Tracking
  const executeSaveStatus = async () => {
    if (!selectedOrder) return;
    try {
      setUpdating(true);
      const res = await fetch(`/api/orders/admin/${selectedOrder._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateForm),
      });

      if (handleAuthError(res, navigate)) return;

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      toast.success(`Order ${selectedOrder.orderNumber} updated!`);
      setShowStatusModal(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.message || "Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  // Handle Save Status & Courier Tracking with Irreversible Warning for Delivered
  const handleSaveStatus = async (e) => {
    if (e) e.preventDefault();
    if (!selectedOrder) return;

    if (updateForm.status === "Delivered" && selectedOrder.status !== "Delivered") {
      setConfirmDeliveryStep(true);
      return;
    }

    await executeSaveStatus();
  };

  // Handle Admin Cancellation Approval or Rejection
  const handleAdminCancellation = async (action) => {
    if (!selectedOrder) return;
    try {
      setCancellingLoading(true);
      const res = await fetch(`/api/orders/admin/${selectedOrder._id}/cancellation`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          adminNote: adminCancelNote,
        }),
      });

      if (handleAuthError(res, navigate)) return;

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to process cancellation resolution");
      }

      if (action === "approve") {
        toast.success(`Order ${selectedOrder.orderNumber} cancellation approved & items restocked.`);
      } else {
        toast.success(`Cancellation rejected for ${selectedOrder.orderNumber}. Customer notified.`);
      }

      setShowCancelModal(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.message || "Failed to process cancellation");
    } finally {
      setCancellingLoading(false);
    }
  };

  // Execute Refund Processing
  const executeProcessRefund = async () => {
    if (!selectedOrder) return;
    try {
      setRefunding(true);
      const res = await fetch(`/api/orders/admin/${selectedOrder._id}/refund`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          refundAmount: refundForm.amount,
          transactionId: refundForm.transactionId,
          adminNote: refundForm.adminNote,
        }),
      });

      if (handleAuthError(res, navigate)) return;

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to process refund");
      }

      toast.success(`Refund of AED ${Number(refundForm.amount).toFixed(2)} processed! Email sent to ${selectedOrder.customer?.email}`);
      setShowRefundModal(false);
      fetchOrders();
    } catch (err) {
      toast.error(err.message || "Failed to process refund");
    } finally {
      setRefunding(false);
    }
  };

  // Handle Process Refund with Irreversible Alert Confirmation
  const handleProcessRefund = async (e) => {
    if (e) e.preventDefault();
    if (!selectedOrder) return;
    setConfirmRefundStep(true);
  };

  // Handle Delete Order Permanently
  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      setDeleting(true);
      const res = await fetch(
        `/api/orders/admin/${orderToDelete._id}?restoreStock=${restoreStockOnDelete}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (handleAuthError(res, navigate)) return;

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete order");
      }

      toast.success(`Order ${orderToDelete.orderNumber} deleted successfully.`);
      setShowDeleteModal(false);
      setOrderToDelete(null);
      if (showDetailModal && selectedOrder?._id === orderToDelete._id) {
        setShowDetailModal(false);
      }
      fetchOrders();
    } catch (err) {
      toast.error(err.message || "Failed to delete order");
    } finally {
      setDeleting(false);
    }
  };

  const getStatusBadge = (status, cancellation) => {
    if (
      status !== "Cancelled" &&
      status !== "Refunded" &&
      cancellation?.requested &&
      cancellation?.status === "Pending"
    ) {
      return {
        bg: "bg-amber-50 text-amber-800 border-amber-300",
        icon: <FaExclamationTriangle className="text-amber-600 animate-pulse" />,
        label: "Cancellation Requested",
      };
    }

    switch (status) {
      case "Placed":
        return {
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          icon: <FaClock className="text-blue-600" />,
          label: "Placed",
        };
      case "Processing":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          icon: <FaSpinner className="text-amber-600 animate-spin" />,
          label: "Processing",
        };
      case "Shipped":
        return {
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          icon: <FaTruck className="text-purple-600" />,
          label: "Shipped",
        };
      case "Delivered":
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <FaCheckCircle className="text-emerald-600" />,
          label: "Delivered",
        };
      case "Cancelled":
        return {
          bg: "bg-rose-50 text-rose-700 border-rose-200",
          icon: <FaTimesCircle className="text-rose-600" />,
          label: "Cancelled",
        };
      case "Refunded":
        return {
          bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
          icon: <FaUndo className="text-indigo-600" />,
          label: "Refunded",
        };
      default:
        return {
          bg: "bg-slate-50 text-slate-700 border-slate-200",
          icon: <FaClock className="text-slate-500" />,
          label: status,
        };
    }
  };

  const tabs = [
    { key: "All", label: "All Orders", count: statusCounts.All },
    { key: "Placed", label: "Placed", count: statusCounts.Placed },
    { key: "Processing", label: "Processing", count: statusCounts.Processing },
    { key: "Shipped", label: "Shipped", count: statusCounts.Shipped },
    { key: "Delivered", label: "Delivered", count: statusCounts.Delivered },
    { key: "Cancelled", label: "Cancelled", count: statusCounts.Cancelled },
    { key: "Refunded", label: "Refunded", count: statusCounts.Refunded || 0 },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 w-full max-w-full overflow-x-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 w-full max-w-full space-y-6">
        {/* Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Store Operations
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <FaClipboardList className="text-[#364f85]" />
              Orders & Shipments
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage UAE customer orders, update delivery milestones, enter courier tracking, and review cancellations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer shadow-sm"
              title="Export filtered orders to Excel spreadsheet / CSV"
            >
              <FaFileExcel className="text-sm" />
              <span>Export to Excel</span>
            </button>

            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 transition cursor-pointer shadow-2xs"
            >
              <FaSync className={loading ? "animate-spin text-[#364f85]" : "text-slate-500"} />
              <span>Refresh Orders</span>
            </button>
          </div>
        </div>

        {/* Filter Pills & Search */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                  statusFilter === tab.key
                    ? "bg-[#364f85] text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/70"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    statusFilter === tab.key
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {tab.count || 0}
                </span>
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative w-full xl:w-80 max-w-full flex items-center shrink-0"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order #, Customer, Emirate..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
            />
            <FaSearch className="absolute left-3 text-slate-400 text-xs pointer-events-none" />
          </form>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden w-full max-w-full">
          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3">
              <span className="w-8 h-8 border-3 border-[#364f85]/30 border-t-[#364f85] rounded-full animate-spin"></span>
              <p className="text-xs text-slate-400 font-medium">Loading orders from server...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <FaClipboardList size={22} />
              </div>
              <h3 className="text-sm font-bold text-slate-700">No Orders Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {statusFilter !== "All"
                  ? `There are currently no orders in "${statusFilter}" status.`
                  : "No orders have been recorded yet."}
              </p>
            </div>
          ) : (
            <>
              {/* ── DESKTOP TABLE VIEW (hidden on mobile <md) ── */}
              <div className="hidden md:block overflow-x-auto w-full max-w-full">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                      <th className="py-3.5 px-4 sm:px-6">Order Details</th>
                      <th className="py-3.5 px-4 sm:px-6">Customer & Contact</th>
                      <th className="py-3.5 px-4 sm:px-6">Destination</th>
                      <th className="py-3.5 px-4 sm:px-6">Items Summary</th>
                      <th className="py-3.5 px-4 sm:px-6">Grand Total</th>
                      <th className="py-3.5 px-4 sm:px-6">Status & Tracking</th>
                      <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((order) => {
                      const badge = getStatusBadge(order.status, order.cancellation);
                      const dateFormatted = new Date(order.createdAt).toLocaleDateString("en-AE", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      });

                      const isCancelPending =
                        order.status !== "Cancelled" &&
                        order.status !== "Refunded" &&
                        order.cancellation?.requested &&
                        order.cancellation?.status === "Pending";

                      return (
                        <tr
                          key={order._id}
                          className={`transition-colors ${
                            isCancelPending ? "bg-amber-50/30 hover:bg-amber-50/60" : "hover:bg-slate-50/50"
                          }`}
                        >
                          {/* Order Details */}
                          <td className="py-4 px-4 sm:px-6 font-medium">
                            <span className="font-mono text-xs font-bold text-[#364f85] block">
                              {order.orderNumber}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {dateFormatted}
                            </span>
                          </td>

                          {/* Customer */}
                          <td className="py-4 px-4 sm:px-6">
                            <p className="font-bold text-slate-900">
                              {order.customer?.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {order.customer?.phone}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate max-w-[160px]">
                              {order.customer?.email}
                            </p>
                          </td>

                          {/* Destination */}
                          <td className="py-4 px-4 sm:px-6">
                            <span className="font-bold text-slate-800 block">
                              {order.shippingAddress?.emirate}
                            </span>
                            <span className="text-[11px] text-slate-500 block truncate max-w-[140px]">
                              {order.shippingAddress?.area}
                            </span>
                            {order.deliveryNotes && (
                              <div
                                className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/90 text-[10px] text-amber-900 font-semibold max-w-[160px] cursor-help"
                                title={`Customer Delivery Note: ${order.deliveryNotes}`}
                              >
                                <FaStickyNote className="text-amber-600 shrink-0 text-[10px]" />
                                <span className="truncate">Note: {order.deliveryNotes}</span>
                              </div>
                            )}
                          </td>

                          {/* Items */}
                          <td className="py-4 px-4 sm:px-6">
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#364f85] font-bold text-[11px] border border-blue-100">
                                {order.items?.length || 0} Item(s)
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate max-w-[100px] mt-1">
                              {order.items?.map((it) => it.productName).join(", ")}
                            </p>
                          </td>

                          {/* Total */}
                          <td className="py-4 px-4 sm:px-6">
                            <span className="text-xs font-black text-slate-900 block">
                              AED {Number(order.pricing?.grandTotal || 0).toFixed(2)}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-semibold block">
                              Card (Paid)
                            </span>
                          </td>

                          {/* Status & Courier */}
                          <td className="py-4 px-4 sm:px-6 space-y-1">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 ${badge.bg}`}
                            >
                              {badge.icon}
                              <span>{badge.label}</span>
                            </span>

                            {order.tracking?.trackingNumber && (
                              <p className="text-[10px] text-slate-500 font-mono">
                                AWB: {order.tracking.trackingNumber}
                              </p>
                            )}
                          </td>

                          {/* Action Buttons */}
                          <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Cancellation Review Button (if customer requested cancel) */}
                              {isCancelPending && (
                                <button
                                  type="button"
                                  onClick={() => openCancelModal(order)}
                                  title="Review Cancellation Request"
                                  className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1 animate-pulse"
                                >
                                  <FaExclamationTriangle size={11} />
                                  <span>Review Cancel</span>
                                </button>
                              )}

                              {/* Refund Button for Cancelled Orders */}
                              {order.status === "Cancelled" && (
                                <button
                                  type="button"
                                  onClick={() => openRefundModal(order)}
                                  title="Process Refund & Send Email"
                                  className="px-2.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1"
                                >
                                  <FaUndo size={11} />
                                  <span>Refund</span>
                                </button>
                              )}

                              {/* Refunded Badge */}
                              {/* {order.status === "Refunded" && (
                                <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-800 text-[10px] font-bold border border-indigo-200">
                                  Refunded
                                </span>
                              )} */}

                              {/* Only show Edit Status/Tracking (pencil) for active in-flight orders */}
                              {order.status !== "Delivered" &&
                                order.status !== "Cancelled" &&
                                order.status !== "Refunded" && (
                                  <button
                                    type="button"
                                    onClick={() => openStatusModal(order)}
                                    title="Update Status & Tracking"
                                    className="p-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#364f85] font-semibold text-xs transition cursor-pointer"
                                  >
                                    <FaEdit size={13} />
                                  </button>
                                )}
                              <button
                                type="button"
                                onClick={() => openDetailModal(order)}
                                title="View Full Invoice"
                                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition cursor-pointer"
                              > 
                                <FaEye size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOrderToDelete(order);
                                  setShowDeleteModal(true);
                                }}
                                title="Delete Order Permanently"
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs transition cursor-pointer"
                              >
                                <FaTrash size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ── MOBILE CARD VIEW (visible on mobile <md) ── */}
              <div className="md:hidden divide-y divide-slate-100">
                {orders.map((order) => {
                  const badge = getStatusBadge(order.status, order.cancellation);
                  const dateFormatted = new Date(order.createdAt).toLocaleDateString("en-AE", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  });
                  const isCancelPending =
                    order.status !== "Cancelled" &&
                    order.status !== "Refunded" &&
                    order.cancellation?.requested &&
                    order.cancellation?.status === "Pending";

                  return (
                    <div
                      key={order._id}
                      className={`p-4 space-y-3 ${isCancelPending ? "bg-amber-50/30" : "bg-white"}`}
                    >
                      {/* Top Row: Order # & Status & Date */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-sm font-black text-[#364f85] block">
                            #{order.orderNumber}
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {dateFormatted}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 shrink-0 ${badge.bg}`}
                        >
                          {badge.icon}
                          <span>{badge.label}</span>
                        </span>
                      </div>

                      {/* Customer & Location */}
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900">{order.customer?.fullName}</span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#364f85] text-[10px] font-bold border border-blue-100">
                            {order.shippingAddress?.emirate || "UAE"}
                          </span>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <a href={`tel:${order.customer?.phone}`} className="hover:text-[#364f85]">
                            {order.customer?.phone}
                          </a>
                          <span className="truncate max-w-[140px]">{order.shippingAddress?.area}</span>
                        </div>
                      </div>

                      {/* Items & Total Row */}
                      <div className="flex items-center justify-between text-xs pt-1">
                        <div className="text-[11px] text-slate-600 truncate max-w-[180px]">
                          <strong>{order.items?.length || 0} item(s):</strong>{" "}
                          <span className="text-slate-500">{order.items?.map((it) => it.productName).join(", ")}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-slate-900 block">
                            AED {Number(order.pricing?.grandTotal || 0).toFixed(2)}
                          </span>
                          <span className="text-[10px] text-emerald-600 font-semibold block">Card (Paid)</span>
                        </div>
                      </div>

                      {/* Waybill / Tracking if exists */}
                      {order.tracking?.trackingNumber && (
                        <div className="text-[10px] text-slate-500 font-mono bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                          AWB: <strong className="text-slate-800">{order.tracking.trackingNumber}</strong> ({order.tracking.courier || "Al Malik Express"})
                        </div>
                      )}

                      {/* Customer Delivery Note */}
                      {order.deliveryNotes && (
                        <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[10px] flex items-center gap-1.5">
                          <FaStickyNote className="text-amber-600 shrink-0" />
                          <span className="truncate">Note: {order.deliveryNotes}</span>
                        </div>
                      )}

                      {/* Action Buttons Row */}
                      <div className="pt-2 flex flex-wrap items-center justify-end gap-1.5 border-t border-slate-100">
                        {isCancelPending && (
                          <button
                            type="button"
                            onClick={() => openCancelModal(order)}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1"
                          >
                            <FaExclamationTriangle size={11} />
                            <span>Review Cancel</span>
                          </button>
                        )}

                        {order.status === "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => openRefundModal(order)}
                            className="px-2.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition cursor-pointer shadow-xs flex items-center gap-1"
                          >
                            <FaUndo size={11} />
                            <span>Refund</span>
                          </button>
                        )}

                        {order.status !== "Delivered" &&
                          order.status !== "Cancelled" &&
                          order.status !== "Refunded" && (
                            <button
                              type="button"
                              onClick={() => openStatusModal(order)}
                              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#364f85] font-bold text-xs transition cursor-pointer flex items-center gap-1"
                            >
                              <FaEdit size={11} />
                              <span>Update</span>
                            </button>
                          )}

                        <button
                          type="button"
                          onClick={() => openDetailModal(order)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer flex items-center gap-1"
                        >
                          <FaEye size={11} />
                          <span>Invoice</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setOrderToDelete(order);
                            setShowDeleteModal(true);
                          }}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs transition cursor-pointer"
                          title="Delete Order"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ── BACKEND PAGINATION BAR ── */}
              {totalOrders > 0 && (
                <div className="p-4 bg-slate-50/70 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 text-slate-500 font-medium text-center sm:text-left">
                    <span>
                      Showing <strong>{(page - 1) * limit + 1}</strong> -{" "}
                      <strong>{Math.min(page * limit, totalOrders)}</strong> of <strong>{totalOrders}</strong> orders
                    </span>
                    <div className="flex items-center gap-1 text-[11px]">
                      <span>Rows:</span>
                      <select
                        value={limit}
                        onChange={(e) => handleLimitChange(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-700 font-bold focus:outline-none focus:border-[#364f85] cursor-pointer"
                      >
                        <option value="10">10</option>
                        <option value="15">15</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page <= 1}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
                    >
                      <FaChevronLeft size={9} /> Prev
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
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl text-xs font-bold transition cursor-pointer ${
                            page === p
                              ? "bg-[#364f85] text-white shadow-xs"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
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
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 cursor-pointer"
                    >
                      Next <FaChevronRight size={9} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ── CANCELLATION REVIEW MODAL (FOR ADMIN) ── */}
        {showCancelModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
              <div className="bg-rose-600 p-5 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <FaExclamationTriangle />
                    Customer Cancellation Request
                  </h3>
                  <p className="text-xs text-rose-100 mt-0.5">
                    Order #{selectedOrder.orderNumber} • {selectedOrder.customer?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Customer Details */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Customer:</span>
                    <span className="font-bold text-slate-900">{selectedOrder.customer?.fullName} ({selectedOrder.customer?.phone})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Grand Total:</span>
                    <span className="font-bold text-slate-900">AED {selectedOrder.pricing?.grandTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Current Status:</span>
                    <span className="font-bold text-amber-700">{selectedOrder.status} (Not Dispatched)</span>
                  </div>
                </div>

                {/* Customer Reason Notes */}
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                  <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider block mb-1">
                    Customer's Reason:
                  </span>
                  <p className="text-rose-950 font-semibold leading-relaxed">
                    "{selectedOrder.cancellation?.reason || "No reason specified"}"
                  </p>
                  <span className="text-[10px] text-rose-500 mt-1 block">
                    Requested on: {new Date(selectedOrder.cancellation?.requestedAt).toLocaleString("en-AE")}
                  </span>
                </div>

                {/* Admin Note Input */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Admin Resolution Note (Sent to Customer via Email)
                  </label>
                  <textarea
                    rows="2"
                    value={adminCancelNote}
                    onChange={(e) => setAdminCancelNote(e.target.value)}
                    placeholder="e.g. Your request has been approved and items restocked."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-[11px] text-[#364f85] leading-relaxed">
                  Approving cancellation will set the order status to <strong>Cancelled</strong>, automatically restock the reserved items to inventory, and send the cancellation approval email to <strong>{selectedOrder.customer?.email}</strong>. Once approved, you can process the refund anytime using the dedicated <strong>Refund</strong> button.
                </div>

                {/* Modal Footer Actions */}
                <div className="pt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={cancellingLoading}
                    onClick={() => handleAdminCancellation("reject")}
                    className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-60 text-slate-700 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <FaBan />
                    <span>Reject Request</span>
                  </button>
                  <button
                    type="button"
                    disabled={cancellingLoading}
                    onClick={() => handleAdminCancellation("approve")}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    <FaUndo />
                    <span>{cancellingLoading ? "Processing..." : "Approve & Restock"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STATUS & COURIER TRACKING MODAL ── */}
        {showStatusModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
              <div className="bg-[#364f85] p-5 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold">
                    {confirmDeliveryStep ? "Confirm Order Completion" : "Update Order Milestone"}
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Order #{selectedOrder.orderNumber} • {selectedOrder.customer?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowStatusModal(false);
                    setConfirmDeliveryStep(false);
                  }}
                  className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {confirmDeliveryStep ? (
                /* IN-MODAL CONFIRMATION VIEW FOR DELIVERED */
                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <FaExclamationTriangle size={22} className="animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-base font-black text-slate-900">
                        Mark Order #{selectedOrder.orderNumber} as Delivered?
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Irreversible milestone confirmation
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-slate-700 space-y-2">
                    <p className="font-semibold text-emerald-950">
                      You are about to mark this order as <strong className="text-emerald-700 uppercase font-black">Delivered</strong> for <strong>{selectedOrder.customer?.fullName}</strong>.
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-emerald-200/60 text-[11px]">
                      <div>
                        <span className="text-slate-500 block">Courier Partner:</span>
                        <span className="font-bold text-slate-800">{updateForm.courier || "Al Malik Express"}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Tracking Number:</span>
                        <span className="font-bold font-mono text-slate-800">{updateForm.trackingNumber || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Warning Alert Banner */}
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
                    <FaExclamationTriangle className="text-amber-600 shrink-0 text-sm mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-black tracking-wide text-amber-900 uppercase text-[11px]">Warning: This action cannot be reverted</p>
                      <p className="font-medium text-amber-800 leading-snug">
                        Once marked as <strong>Delivered</strong>, this order is permanently finalized. Milestone editing will be locked and a delivery confirmation notification will be sent to <strong>{selectedOrder.customer?.email}</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setConfirmDeliveryStep(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      No, Go Back
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => executeSaveStatus()}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-black transition shadow-sm cursor-pointer flex items-center gap-1.5"
                    >
                      <FaCheckCircle size={13} />
                      <span>{updating ? "Completing..." : "Yes, Confirm Delivered"}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveStatus} className="p-6 space-y-4">
                  {/* Customer Delivery Note Banner */}
                  {selectedOrder.deliveryNotes && (
                    <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-xs">
                      <div className="flex items-center gap-1.5 text-amber-800 font-bold text-[11px] mb-1">
                        <FaStickyNote className="text-amber-600" />
                        <span className="uppercase tracking-wider">Customer Delivery Note / Instructions</span>
                      </div>
                      <p className="font-semibold text-slate-800 bg-white/80 p-2.5 rounded-xl border border-amber-200/60 leading-relaxed text-xs">
                        "{selectedOrder.deliveryNotes}"
                      </p>
                    </div>
                  )}

                  {/* Status Selector */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Order Delivery Status
                    </label>
                    {selectedOrder?.status === "Refunded" ? (
                      <div>
                        <select
                          disabled
                          value="Refunded"
                          className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed"
                        >
                          <option value="Refunded">Refunded (Amount Returned to Customer)</option>
                        </select>
                        <div className="mt-1.5 p-2.5 rounded-xl bg-teal-50 border border-teal-200/80 text-[11px] text-teal-900 font-medium flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0"></span>
                          <span>This order is fully refunded. Previous delivery stages are locked and cannot be selected.</span>
                        </div>
                      </div>
                    ) : selectedOrder?.status === "Delivered" ? (
                      <div>
                        <select
                          disabled
                          value="Delivered"
                          className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed"
                        >
                          <option value="Delivered">Delivered (Completed)</option>
                        </select>
                        <div className="mt-1.5 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[11px] text-emerald-900 font-medium flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                          <span>This order is delivered and completed. Previous delivery stages are permanently locked.</span>
                        </div>
                      </div>
                    ) : selectedOrder?.status === "Cancelled" ? (
                      <div>
                        <select
                          disabled
                          value="Cancelled"
                          className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed"
                        >
                          <option value="Cancelled">Cancelled (Restock items)</option>
                        </select>
                        <div className="mt-1.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-[11px] text-rose-900 font-medium flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span>
                          <span>This order is cancelled and items were restocked. To refund, use the green Refund button on the table.</span>
                        </div>
                      </div>
                    ) : (
                      <select
                        value={updateForm.status}
                        onChange={(e) =>
                          setUpdateForm((prev) => ({ ...prev, status: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#364f85]"
                      >
                        <option value="Placed">Placed (New Order)</option>
                        <option value="Processing">Processing (Confirmed & Packing)</option>
                        <option value="Shipped">Shipped (Out for Delivery)</option>
                        <option value="Delivered">Delivered (Completed)</option>
                        {selectedOrder?.cancellation?.requested && (
                          <option value="Cancelled">Cancelled (Customer Request Approved)</option>
                        )}
                      </select>
                    )}
                  </div>

                  {/* Courier Name */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Courier / Delivery Partner
                    </label>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {["Al Malik Express", "Aramex", "Fetchr"].map((cName) => (
                        <button
                          key={cName}
                          type="button"
                          onClick={() =>
                            setUpdateForm((prev) => ({ ...prev, courier: cName }))
                          }
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                            updateForm.courier === cName
                              ? "bg-[#364f85] text-white border-[#364f85]"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {cName}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={updateForm.courier}
                      onChange={(e) =>
                        setUpdateForm((prev) => ({ ...prev, courier: e.target.value }))
                      }
                      placeholder="Courier Company Name"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                    />
                  </div>

                  {/* Tracking Number */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Waybill / Tracking Number
                    </label>
                    <input
                      type="text"
                      value={updateForm.trackingNumber}
                      onChange={(e) =>
                        setUpdateForm((prev) => ({
                          ...prev,
                          trackingNumber: e.target.value,
                        }))
                      }
                      placeholder="e.g. AWB-9823418"
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-[#364f85]"
                    />
                  </div>

                  {/* Tracking URL */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Direct Tracking URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={updateForm.trackingUrl}
                      onChange={(e) =>
                        setUpdateForm((prev) => ({
                          ...prev,
                          trackingUrl: e.target.value,
                        }))
                      }
                      placeholder="https://track.courier.com/..."
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                    />
                  </div>

                  {/* Note */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Status Timeline Note (Optional)
                    </label>
                    <textarea
                      rows="2"
                      value={updateForm.note}
                      onChange={(e) =>
                        setUpdateForm((prev) => ({ ...prev, note: e.target.value }))
                      }
                      placeholder="Add brief internal or customer note..."
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                    />
                  </div>

                  {/* Email Notice */}
                  <div className={`p-3 rounded-xl border text-[11px] flex items-center gap-2 ${
                    selectedOrder?.status === "Refunded" || selectedOrder?.status === "Cancelled" || selectedOrder?.status === "Delivered"
                      ? "bg-slate-50 border-slate-200 text-slate-600"
                      : updateForm.status === "Processing" || updateForm.status === "Placed"
                      ? "bg-slate-50 border-slate-200 text-slate-600"
                      : "bg-blue-50 border-blue-100 text-[#364f85]"
                  }`}>
                    <FaEnvelope className="shrink-0" />
                    <span>
                      {selectedOrder?.status === "Refunded" || selectedOrder?.status === "Cancelled" || selectedOrder?.status === "Delivered"
                        ? "Order is finalized. Courier tracking and internal notes can be saved without sending milestone emails."
                        : updateForm.status === "Processing" || updateForm.status === "Placed"
                        ? "Internal warehouse milestone: No email is sent to the customer for Confirmed & Packing."
                        : `Saving will dispatch a branded delivery update email to ${selectedOrder.customer?.email}.`}
                    </span>
                  </div>

                  {/* Modal Footer */}
                  <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowStatusModal(false);
                        setConfirmDeliveryStep(false);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={updating}
                      className="px-5 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#25375d] disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer"
                    >
                      {updating
                        ? "Updating..."
                        : selectedOrder?.status === "Refunded" || selectedOrder?.status === "Cancelled" || selectedOrder?.status === "Delivered"
                        ? "Save Tracking Details"
                        : updateForm.status === "Processing" || updateForm.status === "Placed"
                        ? "Save Milestone"
                        : "Save & Notify Customer"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ── ORDER DETAIL INVOICE MODAL ── */}
        {showDetailModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 my-8">
              <div className="bg-[#364f85] p-6 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Tax Invoice #{selectedOrder.orderNumber}</h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Placed on {new Date(selectedOrder.createdAt).toLocaleString("en-AE")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderToDelete(selectedOrder);
                      setShowDeleteModal(true);
                    }}
                    className="p-2 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                    title="Delete Order"
                  >
                    <FaTrash size={12} />
                    <span>Delete</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
                  >
                    <FaPrint size={12} />
                    <span>Print</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDetailModal(false)}
                    className="p-2 rounded-xl hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
                {/* Destination & Customer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Recipient & Destination
                    </span>
                    <p className="font-bold text-slate-900">{selectedOrder.shippingAddress?.fullName}</p>
                    <p className="text-slate-600 mt-0.5">
                      {selectedOrder.shippingAddress?.buildingName && `${selectedOrder.shippingAddress.buildingName}, `}
                      {selectedOrder.shippingAddress?.flatNo && `Flat ${selectedOrder.shippingAddress.flatNo}, `}
                      {selectedOrder.shippingAddress?.area}
                    </p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {selectedOrder.shippingAddress?.emirate}, UAE
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Contact Information
                    </span>
                    <p className="text-slate-700 flex items-center gap-1.5">
                      <FaPhoneAlt className="text-[#364f85]" /> {selectedOrder.customer?.phone}
                    </p>
                    <p className="text-slate-700 flex items-center gap-1.5 mt-1">
                      <FaEnvelope className="text-[#364f85]" /> {selectedOrder.customer?.email}
                    </p>
                    <p className="text-emerald-700 font-bold mt-2">
                      Payment: Credit / Debit Card (Paid)
                    </p>
                  </div>
                </div>

                {/* Customer Delivery Note / Special Instructions */}
                {selectedOrder.deliveryNotes && (
                  <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-xs">
                    <div className="flex items-center gap-1.5 text-amber-800 font-bold text-[11px] mb-1.5">
                      <FaStickyNote className="text-amber-600" />
                      <span className="uppercase tracking-wider">Customer Delivery Note & Instructions</span>
                    </div>
                    <p className="font-semibold text-slate-800 bg-white/80 p-3 rounded-xl border border-amber-200/60 leading-relaxed text-xs">
                      "{selectedOrder.deliveryNotes}"
                    </p>
                  </div>
                )}

                {/* Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold">
                        <th className="py-2.5 px-2">Item</th>
                        <th className="py-2.5 px-2 text-center">Qty</th>
                        <th className="py-2.5 px-2 text-right">Unit Price</th>
                        <th className="py-2.5 px-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedOrder.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-3 px-2">
                            <p className="font-bold text-slate-900">{item.productName}</p>
                            {item.brand && (
                              <span className="text-[10px] text-slate-400 font-medium">Brand: {item.brand}</span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-center font-bold text-slate-800">
                            {item.quantity}
                          </td>
                          <td className="py-3 px-2 text-right text-slate-600">
                            AED {Number(item.price).toFixed(2)}
                          </td>
                          <td className="py-3 px-2 text-right font-bold text-slate-900">
                            AED {Number(item.total).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Financial Summary */}
                <div className="pt-3 border-t border-slate-200 flex justify-end">
                  <div className="w-64 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal:</span>
                      <span className="font-bold text-slate-900">
                        AED {Number(selectedOrder.pricing?.subtotal || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping ({selectedOrder.shippingAddress?.emirate}):</span>
                      <span className="font-bold text-slate-900">
                        {selectedOrder.pricing?.shippingFee === 0 ? "FREE" : `AED ${Number(selectedOrder.pricing?.shippingFee).toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>5% UAE VAT:</span>
                      <span className="font-bold text-slate-900">
                        AED {Number(selectedOrder.pricing?.vat || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                      <span>Grand Total:</span>
                      <span className="text-base text-[#364f85]">
                        AED {Number(selectedOrder.pricing?.grandTotal || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── PERMANENT DELETE CONFIRMATION MODAL ── */}
        {showDeleteModal && orderToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
              <div className="bg-rose-600 p-5 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <FaTrash /> Delete Order Permanently
                  </h3>
                  <p className="text-xs text-rose-100 mt-0.5">
                    Order #{orderToDelete.orderNumber} • {orderToDelete.customer?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to permanently delete order <strong>{orderToDelete.orderNumber}</strong>? This will remove the entire order history and invoice record from the database.
                </p>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Total Amount:</span>
                    <span className="font-bold text-slate-900">AED {orderToDelete.pricing?.grandTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Order Status:</span>
                    <span className="font-bold text-slate-900">{orderToDelete.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Items in Order:</span>
                    <span className="font-bold text-slate-900">{orderToDelete.items?.length || 0} items</span>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-700 font-medium cursor-pointer select-none p-3 rounded-xl bg-blue-50/50 border border-blue-100">
                  <input
                    type="checkbox"
                    checked={restoreStockOnDelete}
                    onChange={(e) => setRestoreStockOnDelete(e.target.checked)}
                    className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
                  />
                  <span>Restore reserved items back to product inventory</span>
                </label>

                <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDeleteOrder}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer flex items-center gap-1.5"
                  >
                    <FaTrash size={11} />
                    <span>{deleting ? "Deleting..." : "Permanently Delete"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CUSTOMER REFUND MODAL ── */}
        {showRefundModal && selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
              <div className="bg-teal-600 p-5 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold flex items-center gap-2">
                    <FaUndo />
                    {confirmRefundStep ? "Confirm Refund Issue" : "Process Customer Refund"}
                  </h3>
                  <p className="text-xs text-teal-100 mt-0.5">
                    Order #{selectedOrder.orderNumber} • {selectedOrder.customer?.fullName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowRefundModal(false);
                    setConfirmRefundStep(false);
                  }}
                  className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {confirmRefundStep ? (
                /* IN-MODAL CONFIRMATION VIEW FOR REFUND */
                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                      <FaExclamationTriangle size={22} className="animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-base font-black text-slate-900">
                        Confirm Refund of AED {Number(refundForm.amount).toFixed(2)}?
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Irreversible financial action
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200 text-xs text-slate-700 space-y-2">
                    <p className="font-semibold text-teal-950">
                      Issuing refund to customer <strong>{selectedOrder.customer?.fullName}</strong>.
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-teal-200/60 text-[11px]">
                      <div>
                        <span className="text-slate-500 block">Refund Amount:</span>
                        <span className="font-black text-slate-900">AED {Number(refundForm.amount).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Reference ID:</span>
                        <span className="font-bold font-mono text-slate-800">{refundForm.transactionId || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Warning Alert Banner */}
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
                    <FaExclamationTriangle className="text-amber-600 shrink-0 text-sm mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-black tracking-wide text-amber-900 uppercase text-[11px]">Warning: This action cannot be reverted</p>
                      <p className="font-medium text-amber-800 leading-snug">
                        Once processed, the refund will be permanently finalized, order status will lock to <strong>Refunded</strong>, and the branded refund receipt email will be dispatched to <strong>{selectedOrder.customer?.email}</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setConfirmRefundStep(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      No, Go Back
                    </button>
                    <button
                      type="button"
                      disabled={refunding}
                      onClick={() => executeProcessRefund()}
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-black transition shadow-sm cursor-pointer flex items-center gap-1.5"
                    >
                      <FaUndo size={11} />
                      <span>{refunding ? "Processing..." : "Yes, Confirm & Issue Refund"}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProcessRefund} className="p-6 space-y-4">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Recipient:</span>
                      <span className="font-bold text-slate-900">{selectedOrder.customer?.fullName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Customer Email:</span>
                      <span className="font-bold text-teal-800">{selectedOrder.customer?.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 font-semibold">Order Grand Total:</span>
                      <span className="font-bold text-slate-900">AED {selectedOrder.pricing?.grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Refund Amount (AED) *
                    </label>
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                      <span className="text-xs font-bold text-slate-400 me-2">AED</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={refundForm.amount}
                        onChange={(e) => setRefundForm((prev) => ({ ...prev, amount: e.target.value }))}
                        className="w-full bg-transparent text-sm font-black text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Refund Reference ID
                    </label>
                    <input
                      type="text"
                      value={refundForm.transactionId}
                      onChange={(e) => setRefundForm((prev) => ({ ...prev, transactionId: e.target.value }))}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:border-teal-600"
                      placeholder="RFND-XXXXXX"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Admin Refund Note (Sent to Customer via Email)
                    </label>
                    <textarea
                      rows="2"
                      value={refundForm.adminNote}
                      onChange={(e) => setRefundForm((prev) => ({ ...prev, adminNote: e.target.value }))}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-600"
                      placeholder="e.g. Order cancelled and full amount returned to customer."
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-[11px] text-teal-800 leading-snug">
                    This will change the order status to <strong>Refunded</strong>, update payment status to <strong>Refunded</strong>, and send a branded refund receipt email to <strong>{selectedOrder.customer?.email}</strong>.
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRefundModal(false);
                        setConfirmRefundStep(false);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={refunding}
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer flex items-center gap-1.5"
                    >
                      <FaUndo size={11} />
                      <span>{refunding ? "Processing..." : "Confirm & Send Refund Email"}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ── EXPORT ORDERS TO EXCEL / CSV MODAL ── */}
        {showExportModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden p-6 space-y-5">
              
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shrink-0">
                    <FaFileExcel />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      Export Orders to Excel / CSV
                    </h3>
                    <p className="text-xs text-slate-500">
                      Formatted for UAE VAT tax filing, accounting, and courier manifests.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Quick Date Presets */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Quick Date Presets
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "all", label: "All Orders" },
                    { key: "today", label: "Today" },
                    { key: "7days", label: "Last 7 Days" },
                    { key: "thisMonth", label: "This Month" },
                    { key: "lastMonth", label: "Last Month" },
                    { key: "custom", label: "Custom Range" },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handleExportPresetChange(preset.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
                        exportFilter.preset === preset.key
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                          : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={exportFilter.startDate}
                    onChange={(e) =>
                      setExportFilter((prev) => ({
                        ...prev,
                        preset: "custom",
                        startDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={exportFilter.endDate}
                    onChange={(e) =>
                      setExportFilter((prev) => ({
                        ...prev,
                        preset: "custom",
                        endDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Filter by Status
                </label>
                <select
                  value={exportFilter.status}
                  onChange={(e) =>
                    setExportFilter((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="All">All Statuses (Full Store Export)</option>
                  <option value="Delivered">Delivered Only (For FTA UAE VAT Returns)</option>
                  <option value="Placed">Placed (To Be Packed / Warehouse)</option>
                  <option value="Processing">Processing (Packed & Ready)</option>
                  <option value="Shipped">Shipped (Out With UAE Courier)</option>
                  <option value="Cancelled">Cancelled Orders</option>
                  <option value="Refunded">Refunded Orders</option>
                </select>
              </div>

              {/* Notice */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 leading-snug">
                Exported file includes full order breakdown: <strong>Order #, Date, Customer Details, Delivery Address, Itemized Products, Subtotal, Shipping, 5% UAE VAT, Grand Total, Courier AWB, and Refund References</strong>. Compatible directly with Microsoft Excel & Google Sheets.
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExportOrders}
                  disabled={exporting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-sm cursor-pointer inline-flex items-center gap-2"
                >
                  <FaDownload size={11} className={exporting ? "animate-bounce" : ""} />
                  <span>{exporting ? "Generating Spreadsheet..." : "Download Excel (.CSV)"}</span>
                </button>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
