import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaTruck,
  FaSave,
  FaUndo,
  FaCheckCircle,
  FaCalculator,
  FaShieldAlt,
  FaInfoCircle,
  FaPercent,
  FaMoneyBillWave,
  FaClock,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { useSiteConfig } from "../../context/SiteConfigContext";
import { handleAuthError } from "../../utils/authHandler";

const DEFAULT_RATES = {
  Dubai: 15,
  "Abu Dhabi": 25,
  Sharjah: 20,
  Ajman: 20,
  "Ras Al Khaimah": 30,
  "Umm Al Quwain": 30,
  Fujairah: 35,
};

const EMIRATES_LIST = [
  { name: "Dubai", defaultRate: 15, tag: "Commercial Hub • Fastest Delivery", popular: true },
  { name: "Abu Dhabi", defaultRate: 25, tag: "Capital City • Standard UAE Delivery", popular: true },
  { name: "Sharjah", defaultRate: 20, tag: "Northern Emirates • Same / Next Day", popular: true },
  { name: "Ajman", defaultRate: 20, tag: "Northern Emirates • Express Dispatch", popular: false },
  { name: "Ras Al Khaimah", defaultRate: 30, tag: "Northern Territory • Dedicated Courier", popular: false },
  { name: "Umm Al Quwain", defaultRate: 30, tag: "Coastal Region • Standard Courier", popular: false },
  { name: "Fujairah", defaultRate: 35, tag: "East Coast • Regional Dispatch", popular: false },
];

export default function ShippingConfig() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const { refreshConfig } = useSiteConfig();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [freeDeliveryEnabled, setFreeDeliveryEnabled] = useState(true);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(200);
  const [rates, setRates] = useState(DEFAULT_RATES);
  const [estimatedDeliveryText, setEstimatedDeliveryText] = useState("1 – 3 business days across UAE");
  const [vatRate, setVatRate] = useState(0.05);

  // Calculator State
  const [calcEmirate, setCalcEmirate] = useState("Dubai");
  const [calcSubtotal, setCalcSubtotal] = useState(150);

  // Fetch Shipping Configuration from API
  useEffect(() => {
    fetchShippingConfig();
  }, []);

  const fetchShippingConfig = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/site-config/shipping");
      if (res.ok) {
        const data = await res.json();
        setFreeDeliveryEnabled(data.freeDeliveryEnabled !== undefined ? data.freeDeliveryEnabled : true);
        setFreeDeliveryThreshold(data.freeDeliveryThreshold !== undefined ? Number(data.freeDeliveryThreshold) : 200);
        setRates(data.rates || DEFAULT_RATES);
        setEstimatedDeliveryText(data.estimatedDeliveryText || "1 – 3 business days across UAE");
        setVatRate(data.vatRate !== undefined ? Number(data.vatRate) : 0.05);
      } else {
        toast.error("Could not fetch shipping rates from server");
      }
    } catch (err) {
      console.error("Error fetching shipping config:", err);
      toast.error("Failed to load shipping rates");
    } finally {
      setLoading(false);
    }
  };

  const handleRateChange = (emirate, value) => {
    const num = Math.max(0, parseFloat(value) || 0);
    setRates((prev) => ({
      ...prev,
      [emirate]: num,
    }));
  };

  const handleResetToDefaults = () => {
    if (window.confirm("Reset all 7 Emirates rates and free delivery threshold back to default UAE values?")) {
      setRates(DEFAULT_RATES);
      setFreeDeliveryEnabled(true);
      setFreeDeliveryThreshold(200);
      setVatRate(0.05);
      setEstimatedDeliveryText("1 – 3 business days across UAE");
      toast.success("Reset to defaults! Click 'Save Shipping Rates' to persist.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Admin authentication required.");
      navigate("/admin");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/site-config/shipping", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          freeDeliveryEnabled,
          freeDeliveryThreshold: Number(freeDeliveryThreshold),
          rates,
          estimatedDeliveryText,
          vatRate: Number(vatRate),
        }),
      });

      if (res.status === 401 || res.status === 403) {
        handleAuthError(res, navigate);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update shipping configuration");
      }

      toast.success("Shipping rates & threshold saved successfully!");
      if (refreshConfig) {
        refreshConfig({
          shipping: data.shipping || {
            freeDeliveryEnabled,
            freeDeliveryThreshold: Number(freeDeliveryThreshold),
            rates,
            estimatedDeliveryText,
            vatRate: Number(vatRate),
          },
        });
      }
    } catch (err) {
      console.error("Save shipping error:", err);
      toast.error(err.message || "Failed to save shipping rates");
    } finally {
      setSaving(false);
    }
  };

  // Live Calculator Calculations
  const calcShippingFee = freeDeliveryEnabled && calcSubtotal >= freeDeliveryThreshold
    ? 0
    : Number(rates[calcEmirate] ?? 15);
  const calcIsFree = freeDeliveryEnabled && calcSubtotal >= freeDeliveryThreshold;
  const calcTaxable = Number(calcSubtotal) + calcShippingFee;
  const calcVat = parseFloat((calcTaxable * vatRate).toFixed(2));
  const calcGrandTotal = parseFloat((calcTaxable + calcVat).toFixed(2));

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 w-full max-w-full overflow-x-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-4 lg:p-8 w-full max-w-full space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-[#364f85]/10 text-[#364f85] rounded-xl">
                <FaTruck size={20} />
              </span>
              <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 font-heading">
                UAE Shipping Rates Configuration
              </h1>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Adjust delivery fees per Emirate and manage the Free Delivery Threshold without touching any code.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleResetToDefaults}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition shadow-sm"
            >
              <FaUndo size={12} />
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#364f85] text-white text-xs font-bold rounded-xl hover:bg-[#2a3e6a] disabled:opacity-50 transition shadow-md shadow-[#364f85]/20"
            >
              <FaSave size={14} />
              {saving ? "Saving Changes..." : "Save Shipping Rates"}
            </button>
          </div>
        </div>

        {/* Top Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Free Delivery</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">
                {freeDeliveryEnabled ? `Over AED ${freeDeliveryThreshold}` : "Disabled"}
              </p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${freeDeliveryEnabled ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-slate-100 text-slate-500"}`}>
              {freeDeliveryEnabled ? "Active" : "Off"}
            </span>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rates Range</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">
                AED {Math.min(...Object.values(rates))} – {Math.max(...Object.values(rates))}
              </p>
            </div>
            <span className="p-3 bg-blue-50 text-[#364f85] rounded-xl">
              <FaMoneyBillWave size={18} />
            </span>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Emirates Covered</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">7 of 7 Emirates</p>
            </div>
            <span className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <FaCheckCircle size={18} />
            </span>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">UAE VAT Rate</p>
              <p className="text-xl font-extrabold text-slate-900 mt-1">{(vatRate * 100).toFixed(0)}% (Standard)</p>
            </div>
            <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <FaPercent size={16} />
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center bg-white rounded-2xl border border-slate-200">
            <div className="w-8 h-8 border-3 border-[#364f85] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-500">Loading current shipping configuration...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: 7 Emirates Matrix (Spans 2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Emirates Delivery Rates Matrix
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Specify the standard delivery fee in AED applied to checkout for each Emirate.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#364f85] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    Live at Checkout
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {EMIRATES_LIST.map((em) => {
                    const currentRate = rates[em.name] ?? em.defaultRate;
                    return (
                      <div
                        key={em.name}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#364f85] flex items-center justify-center font-extrabold text-sm shrink-0">
                            {em.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900">{em.name}</h3>
                              {em.popular && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                  Major Route
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{em.tag}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:border-[#364f85] focus-within:ring-2 focus-within:ring-[#364f85]/10">
                            <span className="text-xs font-bold text-slate-400 me-2">AED</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={currentRate}
                              onChange={(e) => handleRateChange(em.name, e.target.value)}
                              className="w-20 bg-transparent text-sm font-extrabold text-slate-900 focus:outline-none text-right"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRateChange(em.name, em.defaultRate)}
                            title={`Reset to default AED ${em.defaultRate}`}
                            className="p-2 text-slate-400 hover:text-[#364f85] hover:bg-slate-100 rounded-lg transition"
                          >
                            <FaUndo size={11} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Notice & Policy */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h3 className="text-sm font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                  <FaClock className="text-[#364f85]" />
                  Estimated Timeframe & Display Text
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  This text is shown to customers on the checkout page delivery section.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">
                      Delivery Notice Line
                    </label>
                    <input
                      type="text"
                      value={estimatedDeliveryText}
                      onChange={(e) => setEstimatedDeliveryText(e.target.value)}
                      placeholder="e.g. 1 – 3 business days across UAE"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#364f85]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">
                        UAE VAT Rate (Decimal, 0.05 = 5%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="0.5"
                        step="0.01"
                        value={vatRate}
                        onChange={(e) => setVatRate(parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#364f85]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">
                        Effective VAT Percentage
                      </label>
                      <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-700">
                        {(vatRate * 100).toFixed(1)}% applied to Subtotal + Shipping
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Free Delivery Rules & Live Simulator */}
            <div className="space-y-6">
              
              {/* Free Delivery Control Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <FaShieldAlt className="text-emerald-600" />
                    Free Delivery Rule
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={freeDeliveryEnabled}
                      onChange={(e) => setFreeDeliveryEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                  When enabled, any checkout cart reaching this minimum order amount automatically unlocks AED 0 shipping.
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Free Delivery Threshold (AED)
                  </label>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/10">
                    <span className="text-sm font-extrabold text-slate-400 me-2">AED</span>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      disabled={!freeDeliveryEnabled}
                      value={freeDeliveryThreshold}
                      onChange={(e) => setFreeDeliveryThreshold(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full bg-transparent text-lg font-black text-slate-900 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Standard e-commerce recommendation for UAE is AED 150 – AED 250.
                  </p>
                </div>

                <div className="mt-5 p-4 bg-emerald-50/60 border border-emerald-100 rounded-xl text-xs text-emerald-800">
                  <p className="font-bold flex items-center gap-1.5 mb-1">
                    <FaCheckCircle size={13} className="text-emerald-600" />
                    Customer Banner Display
                  </p>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    "Free Delivery on Orders over AED {freeDeliveryThreshold}" banner is dynamically updated across the checkout page and cart drawer.
                  </p>
                </div>
              </div>

              {/* Live Calculator & Preview Card */}
              <div className="bg-slate-900 text-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="p-2 bg-white/10 text-emerald-400 rounded-xl">
                    <FaCalculator size={16} />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">Live Rates Simulator</h3>
                    <p className="text-[11px] text-slate-400">Test how rates calculate at checkout</p>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Select Emirate
                    </label>
                    <select
                      value={calcEmirate}
                      onChange={(e) => setCalcEmirate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-blue-400"
                    >
                      {EMIRATES_LIST.map((em) => (
                        <option key={em.name} value={em.name}>
                          {em.name} (AED {rates[em.name] ?? em.defaultRate})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Cart Subtotal (AED)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10"
                      value={calcSubtotal}
                      onChange={(e) => setCalcSubtotal(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-blue-400"
                    />
                  </div>
                </div>

                {/* Calculation Breakdown */}
                <div className="pt-4 border-t border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Cart Subtotal:</span>
                    <span className="font-semibold">AED {Number(calcSubtotal).toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between items-center text-slate-300">
                    <span>Shipping to {calcEmirate}:</span>
                    {calcIsFree ? (
                      <span className="font-bold text-emerald-400">FREE (AED 0.00)</span>
                    ) : (
                      <span className="font-semibold">AED {calcShippingFee.toFixed(2)}</span>
                    )}
                  </div>

                  <div className="flex justify-between text-slate-300">
                    <span>UAE 5% VAT:</span>
                    <span className="font-semibold">AED {calcVat.toFixed(2)}</span>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-sm font-extrabold text-white">
                    <span>Grand Total:</span>
                    <span className="text-emerald-400 text-base">AED {calcGrandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <FaSave size={12} />
                    {saving ? "Saving..." : "Apply & Save Rates"}
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
