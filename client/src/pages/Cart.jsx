import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import CartEmailEnquiryModal from "../components/CartEmailEnquiryModal";
import { buildCartWhatsAppUrl, sendCartEmailEnquiry } from "../utils/cartEnquiry";
import {
  BsBag,
  BsTrash,
  BsPlus,
  BsDash,
  BsArrowLeft,
  BsShieldCheck,
  BsWhatsapp,
  BsEnvelope,
} from "react-icons/bs";

export default function Cart() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const { config, getWhatsAppLink } = useSiteConfig();

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailSending, setEmailSending] = useState(false);

  const handleWhatsAppEnquiry = () => {
    const url = buildCartWhatsAppUrl({
      cartItems,
      cartSubtotal,
      config,
      getWhatsAppLink,
      user,
    });
    window.open(url, "_blank");
  };

  const handleEmailEnquiry = async () => {
    if (!user) {
      setShowEmailModal(true);
      return;
    }

    try {
      setEmailSending(true);
      await sendCartEmailEnquiry({
        name: user.fullName || user.name || "Customer",
        email: user.email,
        phone: user.phone || "Not provided",
        cartItems,
        cartSubtotal,
      });
      await clearCart({ silent: true });
      toast.success("Cart enquiry sent via email! Our team will contact you shortly.");
    } catch (err) {
      toast.error(err.message || "Failed to send enquiry");
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="bg-slate-50 py-10 px-4 sm:px-6 min-h-[70vh]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-8 border-b border-slate-200/80 gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Shopping Cart
              <span className="text-sm font-bold text-[#364f85] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                {cartCount} {cartCount === 1 ? "Item" : "Items"}
              </span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {user
                ? "Items saved in your account cart — enquire anytime via WhatsApp or Email"
                : "Add items to your cart and send an instant WhatsApp or Email enquiry"}
            </p>
          </div>

          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <BsTrash /> Clear Entire Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <BsBag size={32} />
            </div>
            <h2 className="text-xl font-black text-slate-900">Your cart is currently empty</h2>
            <p className="text-sm text-slate-500 mt-2">
              Browse our collection of office and stationery supplies across UAE.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#364f85] text-white font-bold text-sm shadow-md hover:bg-[#2b3e6b] transition"
            >
              <BsArrowLeft /> Return to Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Items Table / Cards */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => {
                const prod = item.productId || {};
                const maxStock = prod.quantity || 0;

                return (
                  <div
                    key={item._id}
                    className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-6"
                  >
                    <div className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-100 p-2 shrink-0 flex items-center justify-center">
                      <img
                        src={prod.images?.[0] || "https://placehold.co/200x200?text=No+Image"}
                        alt={prod.productName || "Product"}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <Link
                          to={`/product/${prod._id}`}
                          className="text-base font-extrabold text-slate-900 hover:text-[#364f85] transition truncate"
                        >
                          {prod.productName}
                        </Link>
                        <span className="text-lg font-black text-[#0A1F44] whitespace-nowrap">
                          <span className="text-xs text-[#364f85] font-bold mr-1">AED</span>
                          {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-center sm:justify-start gap-3 text-xs text-slate-500 mb-4">
                        {prod.brand && (
                          <span className="font-bold text-[#364f85] uppercase tracking-wider bg-blue-50 px-2.5 py-0.5 rounded">
                            {prod.brand}
                          </span>
                        )}
                        <span>•</span>
                        <span>AED {item.price} each</span>
                        <span>•</span>
                        <span className="text-green-600 font-bold">In Stock ({maxStock})</span>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        {/* Counter */}
                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50/50 overflow-hidden shadow-sm">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/60 disabled:opacity-30 transition cursor-pointer"
                          >
                            <BsDash size={16} />
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= maxStock}
                            className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/60 disabled:opacity-30 transition cursor-pointer"
                          >
                            <BsPlus size={16} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item._id)}
                          className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <BsTrash size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Enquiry Summary Sidebar */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm sticky top-28 space-y-6">
              <h2 className="text-lg font-black text-slate-900">Cart Enquiry Summary</h2>

              <div className="space-y-3 text-sm pb-4 border-b border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Products Selected</span>
                  <span className="font-bold text-slate-900">{cartItems.length}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Quantity ({cartCount} items)</span>
                  <span className="font-bold text-slate-900">AED {cartSubtotal.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-base font-bold text-slate-900">Estimated Subtotal</span>
                <span className="text-2xl font-black text-[#0A1F44]">
                  <span className="text-xs text-[#364f85] font-bold mr-1">AED</span>
                  {cartSubtotal.toLocaleString()}
                </span>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleWhatsAppEnquiry}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-600/20 transition cursor-pointer"
                >
                  <BsWhatsapp size={18} />
                  <span>Enquire via WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleEmailEnquiry}
                  disabled={emailSending}
                  className="w-full py-3.5 rounded-2xl bg-[#364f85] hover:bg-[#2b3e6b] text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-[#364f85]/20 transition cursor-pointer disabled:opacity-60"
                >
                  <BsEnvelope size={18} />
                  <span>{emailSending ? "Sending Enquiry..." : "Enquire via Email"}</span>
                </button>
              </div>

              <div className="space-y-2 pt-2 text-xs text-slate-400">
                <p className="flex items-center gap-2">
                  <BsShieldCheck className="text-green-600 text-sm shrink-0" />
                  All {cartItems.length} cart {cartItems.length === 1 ? "item" : "items"} will be included in your enquiry
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <CartEmailEnquiryModal
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        cartItems={cartItems}
        cartSubtotal={cartSubtotal}
      />
    </div>
  );
}
