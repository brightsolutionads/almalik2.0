import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BsShieldCheck,
  BsTruck,
  BsArrowLeft,
  BsCheckCircleFill,
  BsGeoAlt,
  BsPlusLg,
  BsTelephone,
  BsEnvelope,
  BsCreditCard,
  BsCashCoin,
  BsBuilding,
  BsChevronRight,
  BsBagCheck,
  BsLock,
  BsInfoCircle
} from "react-icons/bs";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSiteConfig } from "../context/SiteConfigContext";

export const UAE_EMIRATES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Umm Al Quwain",
  "Fujairah"
];

export const UAE_SHIPPING_RATES = {
  Dubai: 15,
  Sharjah: 20,
  Ajman: 20,
  "Abu Dhabi": 25,
  "Ras Al Khaimah": 30,
  "Umm Al Quwain": 30,
  Fujairah: 35
};

export const FREE_DELIVERY_THRESHOLD = 200; // Free shipping above AED 200
export const VAT_RATE = 0.05; // 5% UAE VAT

export default function Checkout() {
  const navigate = useNavigate();
  const { user, token, setUser } = useAuth();
  const { cartItems, cartCount, cartSubtotal, loading: cartLoading, fetchCart } = useCart();
  const { config } = useSiteConfig();

  // Dynamic shipping configuration from SiteConfig
  const shippingConfig = config?.shipping || {};
  const shippingRates = {
    ...UAE_SHIPPING_RATES,
    ...(shippingConfig.rates instanceof Object ? shippingConfig.rates : {}),
  };
  const freeDeliveryEnabled = shippingConfig.freeDeliveryEnabled !== undefined ? shippingConfig.freeDeliveryEnabled : true;
  const freeDeliveryThreshold = Number(shippingConfig.freeDeliveryThreshold) || FREE_DELIVERY_THRESHOLD;
  const vatRate = shippingConfig.vatRate !== undefined ? Number(shippingConfig.vatRate) : VAT_RATE;
  const estimatedDeliveryText = shippingConfig.estimatedDeliveryText || "1 – 3 business days across UAE";

  // Selected delivery address ID
  const [selectedAddressId, setSelectedAddressId] = useState("");

  // Address creation form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [addressForm, setAddressForm] = useState({
    label: "Home",
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    emirate: "Dubai",
    area: "",
    buildingName: "",
    flatNo: "",
    landmark: "",
    isDefault: false
  });

  // Delivery instructions & payment method
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card"); // "card" | "cod"

  // Sync default or first address when user data is ready
  useEffect(() => {
    if (user?.addresses && user.addresses.length > 0) {
      const defaultAddr = user.addresses.find((a) => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr._id);
      } else if (!selectedAddressId) {
        setSelectedAddressId(user.addresses[0]._id);
      }
    } else {
      setShowAddressForm(true);
    }
  }, [user]);

  // Find the currently selected address object
  const activeAddress = (user?.addresses || []).find(
    (addr) => addr._id === selectedAddressId
  );

  // Active emirate determines the shipping fee
  const activeEmirate = activeAddress?.emirate || addressForm.emirate || "Dubai";

  // Calculations
  const isFreeDelivery = freeDeliveryEnabled && cartSubtotal >= freeDeliveryThreshold;
  const shippingFee = isFreeDelivery
    ? 0
    : (shippingRates[activeEmirate] ?? 15);
  const amountToFreeDelivery = Math.max(
    0,
    freeDeliveryThreshold - cartSubtotal
  );

  const taxableAmount = cartSubtotal + shippingFee;
  const vatAmount = parseFloat((taxableAmount * vatRate).toFixed(2));
  const grandTotal = parseFloat((taxableAmount + vatAmount).toFixed(2));

  // Handle saving new inline address
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!addressForm.fullName.trim() || !addressForm.area.trim()) {
      toast.error("Please fill in your name and area");
      return;
    }

    try {
      setSavingAddress(true);
      const res = await fetch("/api/auth/address", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...addressForm,
          phone: addressForm.phone || user?.phone || ""
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to save address");
      }

      setUser((prev) => ({ ...prev, addresses: data }));
      toast.success("Delivery address saved!");

      // Auto select the new address (last item in returned array)
      if (Array.isArray(data) && data.length > 0) {
        setSelectedAddressId(data[data.length - 1]._id);
      }

      setShowAddressForm(false);
    } catch (err) {
      toast.error(err.message || "Failed to save address");
    } finally {
      setSavingAddress(false);
    }
  };

  // Handle order submission & stock control
  const handlePlaceOrder = async () => {
    if (!activeAddress) {
      toast.error("Please add or select a delivery address first");
      setShowAddressForm(true);
      return;
    }

    try {
      setSubmittingOrder(true);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shippingAddress: activeAddress,
          deliveryNotes,
          paymentMethod: "card",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to process order.");
      }

      await fetchCart();
      toast.success(`Order ${data.order.orderNumber} confirmed! Stock reserved.`);
      navigate(`/my-orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.message || "Failed to place order.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  // If cart is empty, show empty state
  if (!cartLoading && cartItems.length === 0) {
    return (
      <div className="min-h-[70vh] bg-slate-50/50 flex items-center justify-center py-16 px-4">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xs max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#364f85] flex items-center justify-center mx-auto mb-4">
            <BsBagCheck size={28} />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Your Cart is Empty
          </h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            You don't have any items in your cart to checkout yet. Browse our
            stationery and office collection to get started.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold transition-all shadow-sm"
          >
            <BsArrowLeft /> Return to Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/50 min-h-screen pb-20">
      {/* ── BREADCRUMB & HEADER ── */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <nav className="flex items-center gap-2 text-xs text-slate-400">
                <Link to="/" className="hover:text-[#364f85] transition-colors">
                  Home
                </Link>
                <BsChevronRight size={10} />
                <Link
                  to="/cart"
                  className="hover:text-[#364f85] transition-colors"
                >
                  Cart
                </Link>
                <BsChevronRight size={10} />
                <span className="text-slate-900 font-semibold">Checkout</span>
              </nav>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
                Checkout & Shipping
              </h1>
            </div>

            {/* Security Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-semibold w-fit">
              <BsLock className="text-emerald-600" />
              <span>256-Bit Encrypted Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CHECKOUT CONTAINER ── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── LEFT COLUMN: DELIVERY ADDRESS & SHIPPING DETAILS (7 COLUMNS) ── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Free Delivery Banner */}
            <div
              className={`p-4 rounded-2xl border transition-all ${
                isFreeDelivery
                  ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                  : "bg-blue-50/80 border-blue-200 text-blue-900"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isFreeDelivery
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-blue-100 text-[#364f85]"
                    }`}
                  >
                    <BsTruck size={20} />
                  </div>
                  <div>
                    {isFreeDelivery ? (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">
                          Free UAE Delivery Unlocked!
                        </p>
                        <p className="text-xs mt-0.5 opacity-90">
                          Your order qualifies for 100% Free Shipping to any of
                          the 7 Emirates.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">
                          Free Delivery on Orders over AED {freeDeliveryThreshold}
                        </p>
                        <p className="text-xs mt-0.5 opacity-90">
                          Add{" "}
                          <strong className="font-extrabold underline">
                            AED {amountToFreeDelivery.toFixed(2)}
                          </strong>{" "}
                          more to your cart to get Free UAE Delivery!
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {!isFreeDelivery && (
                  <Link
                    to="/"
                    className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-[#364f85] font-bold text-xs hover:bg-blue-50 transition-colors shrink-0"
                  >
                    Add Items
                  </Link>
                )}
              </div>
            </div>

            {/* STEP 1: Customer Info Box */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#364f85] text-white flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    Contact Information
                  </h2>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  Logged in as <strong className="text-slate-700">{user?.fullName}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                  <BsEnvelope className="text-slate-400 text-sm" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Email Address
                    </span>
                    <span className="font-semibold text-slate-800 truncate block">
                      {user?.email}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                  <BsTelephone className="text-slate-400 text-sm" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Phone Number
                    </span>
                    <span className="font-semibold text-slate-800 truncate block">
                      {user?.phone || "No phone added"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* STEP 2: Delivery Address Selection & Inline Creator */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#364f85] text-white flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    Delivery Address (UAE)
                  </h2>
                </div>

                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#364f85] text-[#364f85] text-xs font-bold transition-all cursor-pointer bg-slate-50 hover:bg-white"
                  >
                    <BsPlusLg size={12} /> Add New Address
                  </button>
                )}
              </div>

              {/* Saved Address Cards */}
              {user?.addresses && user.addresses.length > 0 && !showAddressForm && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {user.addresses.map((addr) => {
                    const isSelected = addr._id === selectedAddressId;
                    return (
                      <div
                        key={addr._id}
                        onClick={() => setSelectedAddressId(addr._id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative flex flex-col justify-between ${
                          isSelected
                            ? "border-[#364f85] bg-blue-50/20 shadow-xs"
                            : "border-slate-200/80 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
                              {addr.label || "Home"}
                            </span>
                            {isSelected && (
                              <span className="text-xs font-bold text-[#364f85] flex items-center gap-1">
                                <BsCheckCircleFill size={14} /> Selected
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-900">
                            {addr.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            {addr.flatNo ? `Unit ${addr.flatNo}, ` : ""}
                            {addr.buildingName ? `${addr.buildingName}, ` : ""}
                            {addr.area}
                          </p>
                          <p className="text-[11px] font-bold text-slate-800 mt-1 flex items-center gap-1">
                            <BsGeoAlt size={12} className="text-[#364f85]" />
                            {addr.emirate}, UAE
                          </p>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <span>{addr.phone || user?.phone}</span>
                          <span className="text-[10px] font-semibold text-[#364f85]">
                            Shipping: AED {shippingRates[addr.emirate] || 15}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Inline Address Creation Form */}
              {showAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <BsGeoAlt className="text-[#364f85]" /> Enter Delivery
                      Address
                    </h3>
                    {user?.addresses && user.addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Address Label
                      </label>
                      <select
                        value={addressForm.label}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            label: e.target.value
                          }))
                        }
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      >
                        <option value="Home">Home</option>
                        <option value="Office">Office</option>
                        <option value="Warehouse">Warehouse</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Select Emirate *
                      </label>
                      <select
                        value={addressForm.emirate}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            emirate: e.target.value
                          }))
                        }
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-[#364f85]"
                      >
                        {UAE_EMIRATES.map((em) => (
                          <option key={em} value={em}>
                            {em} (AED {shippingRates[em]} Delivery)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Full Recipient Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.fullName}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            fullName: e.target.value
                          }))
                        }
                        placeholder="e.g. John Doe"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Area / Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.area}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            area: e.target.value
                          }))
                        }
                        placeholder="e.g. Business Bay, Al Khaleej Road, Deira"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Building / Tower / Villa Name
                      </label>
                      <input
                        type="text"
                        value={addressForm.buildingName}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            buildingName: e.target.value
                          }))
                        }
                        placeholder="e.g. Al Moosa Tower 1"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Flat / Office / Villa No.
                      </label>
                      <input
                        type="text"
                        value={addressForm.flatNo}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            flatNo: e.target.value
                          }))
                        }
                        placeholder="e.g. Office 402"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        Nearby Landmark (Optional)
                      </label>
                      <input
                        type="text"
                        value={addressForm.landmark}
                        onChange={(e) =>
                          setAddressForm((prev) => ({
                            ...prev,
                            landmark: e.target.value
                          }))
                        }
                        placeholder="e.g. Near Metro Station / Behind Mall"
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2.5">
                    {user?.addresses && user.addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={savingAddress}
                      className="px-5 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#25375d] text-white text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {savingAddress ? "Saving Address..." : "Save Address"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* STEP 3: Shipping Method & Order Notes */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <span className="w-7 h-7 rounded-full bg-[#364f85] text-white flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Shipping Method & Instructions
                </h2>
              </div>

              {/* Delivery Speed Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100/70 text-[#364f85] flex items-center justify-center shrink-0">
                    <BsTruck size={20} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">
                      Standard UAE Delivery to {activeEmirate}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Dispatched directly from Al Malik warehouse ({estimatedDeliveryText})
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {isFreeDelivery ? (
                    <div>
                      <span className="text-xs font-bold text-emerald-600 block">
                        FREE
                      </span>
                      <span className="text-[10px] text-slate-400 line-through">
                        AED {shippingRates[activeEmirate] || 15}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-900">
                      AED {shippingRates[activeEmirate] || 15}
                    </span>
                  )}
                </div>
              </div>

              {/* Delivery Notes */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Delivery Notes / Special Instructions (Optional)
                </label>
                <textarea
                  rows="2"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Please leave with security desk, or call 15 minutes before arrival..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#364f85] transition-all"
                />
              </div>
            </div>

            {/* STEP 4: Payment Method Selection */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#364f85] text-white flex items-center justify-center text-xs font-bold">
                    4
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    Payment Method
                  </h2>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Trial Card Mode Active
                </span>
              </div>

              {/* Only Credit / Debit Card is accepted */}
              <div className="border-2 border-[#364f85] bg-blue-50/20 rounded-2xl p-5 relative shadow-xs">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#364f85] text-white flex items-center justify-center shadow-xs">
                      <BsCreditCard size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          Credit / Debit Card
                        </h3>
                        <span className="text-[10px] uppercase font-bold text-[#364f85] bg-blue-100/70 px-2 py-0.5 rounded">
                          Test Mode
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Accepts Visa, MasterCard & Amex
                      </p>
                    </div>
                  </div>
                  <BsCheckCircleFill className="text-[#364f85] text-lg shrink-0 mt-1" />
                </div>

                {/* Simulated Card Test Notice */}
                <div className="p-3.5 rounded-xl bg-white border border-blue-100 text-xs text-slate-700 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                    <span className="font-semibold tracking-wider">•••• •••• •••• 4242</span>
                    <span>EXP 12/28</span>
                    <span>CVC •••</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed flex items-start gap-1.5">
                    <BsInfoCircle className="text-[#364f85] shrink-0 mt-0.5" />
                    <span>
                      <strong>Trial Mode Notice:</strong> Card payment is bypassed for testing purposes. Clicking <strong>Pay & Place Order</strong> will immediately verify stock, deduct inventory, and generate your order invoice.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: STICKY ORDER SUMMARY (5 COLUMNS) ── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  Order Summary
                </h2>
                <span className="text-xs font-bold text-[#364f85] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  {cartCount} Items
                </span>
              </div>

              {/* Items Preview List */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center gap-3 py-1.5 border-b border-slate-50 last:border-0"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={
                          item.productId?.images?.[0] ||
                          "https://placehold.co/100x100?text=Item"
                        }
                        alt={item.productId?.productName || "Product"}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {item.productId?.productName}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Qty: {item.quantity} × AED{" "}
                        {Number(item.price || 0).toFixed(2)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-800 shrink-0">
                      AED {((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculation Breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cartCount} items)</span>
                  <span className="font-semibold text-slate-900">
                    AED {cartSubtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center text-slate-600">
                  <div className="flex items-center gap-1">
                    <span>Shipping to {activeEmirate}</span>
                  </div>
                  {isFreeDelivery ? (
                    <span className="font-bold text-emerald-600">
                      FREE (Over AED 200)
                    </span>
                  ) : (
                    <span className="font-semibold text-slate-900">
                      AED {shippingFee.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>5% UAE VAT</span>
                  <span className="font-semibold text-slate-900">
                    AED {vatAmount.toFixed(2)}
                  </span>
                </div>

                {/* Grand Total */}
                <div className="pt-3 border-t border-slate-200/80 flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">
                      Grand Total
                    </span>
                    <span className="text-[10px] text-slate-400 block font-normal">
                      Includes AED {vatAmount.toFixed(2)} (5% UAE VAT)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-[#364f85] mr-1">
                      AED
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Complete Order / Proceed CTA */}
              <button
                type="button"
                disabled={submittingOrder}
                onClick={handlePlaceOrder}
                className="w-full py-4 rounded-2xl bg-[#364f85] hover:bg-[#25375d] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#364f85]/20 hover:shadow-xl active:scale-[0.98] transition-all cursor-pointer"
              >
                {submittingOrder ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Processing Order & Reserving Stock...</span>
                  </>
                ) : (
                  <>
                    <span>Pay with Card & Place Order</span>
                    <BsChevronRight size={14} />
                  </>
                )}
              </button>

              {/* Trust Guarantees */}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-400 text-center">
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-slate-50">
                  <BsShieldCheck className="text-emerald-600" />
                  <span>100% Genuine Supplies</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 p-2 rounded-xl bg-slate-50">
                  <BsBuilding className="text-[#364f85]" />
                  <span>Official UAE Tax Invoice</span>
                </div>
              </div>
            </div>

            {/* Back to Cart link */}
            <div className="text-center">
              <Link
                to="/cart"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#364f85] transition-colors"
              >
                <BsArrowLeft /> Modify Cart Items
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
