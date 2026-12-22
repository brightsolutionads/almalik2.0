import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useSiteConfig } from "../context/SiteConfigContext";
import CartEmailEnquiryModal from "./CartEmailEnquiryModal";
import { buildCartWhatsAppUrl, sendCartEmailEnquiry } from "../utils/cartEnquiry";
import { BsBag, BsX, BsTrash, BsPlus, BsDash, BsWhatsapp, BsEnvelope } from "react-icons/bs";

export default function CartDrawer() {
  const {
    isDrawerOpen,
    setIsDrawerOpen,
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
      setIsDrawerOpen(false);
      toast.success("Cart enquiry sent via email! Our team will contact you shortly.");
    } catch (err) {
      toast.error(err.message || "Failed to send enquiry");
    } finally {
      setEmailSending(false);
    }
  };

  if (!isDrawerOpen && !showEmailModal) return null;

  return (
    <>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[1000] overflow-hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex">
            <div className="w-full sm:w-[420px] max-w-full bg-white shadow-2xl flex flex-col justify-between h-full">
              {/* Header */}
              <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#364f85] flex items-center justify-center font-bold">
                    <BsBag className="text-lg" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">Your Cart</h2>
                    <p className="text-xs font-semibold text-slate-500">
                      {cartCount} {cartCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-200/60 text-slate-600 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer"
                >
                  <BsX className="text-2xl" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4">
                {cartItems.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                      <BsBag size={28} />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">Your cart is empty</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                      Explore our stationery and office supplies to add items.
                    </p>
                    <button
                      onClick={() => setIsDrawerOpen(false)}
                      className="mt-6 px-6 py-2.5 rounded-full bg-[#364f85] text-white font-bold text-xs shadow-md hover:bg-[#2a4073] transition cursor-pointer"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => {
                    const prod = item.productId || {};
                    const maxStock = prod.quantity || 0;

                    return (
                      <div
                        key={item._id}
                        className="flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl border border-slate-100 bg-slate-50/50 relative group"
                      >
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white border border-slate-200 p-1.5 sm:p-2 shrink-0 flex items-center justify-center overflow-hidden">
                          <img
                            src={prod.images?.[0] || "https://placehold.co/200x200?text=No+Image"}
                            alt={prod.productName || "Product"}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <Link
                                to={`/product/${prod._id}`}
                                onClick={() => setIsDrawerOpen(false)}
                                className="text-xs sm:text-sm font-bold text-slate-900 truncate hover:text-[#364f85] transition block"
                                title={prod.productName}
                              >
                                {prod.productName || "Product"}
                              </Link>
                              <button
                                onClick={() => removeItem(item._id)}
                                className="text-slate-400 hover:text-red-500 transition p-1 shrink-0 cursor-pointer"
                                title="Remove item"
                              >
                                <BsTrash size={14} />
                              </button>
                            </div>

                            {prod.brand && (
                              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#364f85] bg-blue-50 px-2 py-0.5 rounded-sm inline-block mt-0.5">
                                {prod.brand}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between mt-2.5 sm:mt-3">
                            {/* Quantity Counter */}
                            <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
                              <button
                                onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition cursor-pointer"
                              >
                                <BsDash size={13} />
                              </button>
                              <span className="w-7 sm:w-8 text-center text-xs font-bold text-slate-800">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                disabled={item.quantity >= maxStock}
                                className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition cursor-pointer"
                              >
                                <BsPlus size={13} />
                              </button>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <span className="text-[10px] sm:text-xs text-slate-400 font-bold mr-1">AED</span>
                              <span className="text-sm sm:text-base font-black text-slate-900">
                                {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer / Summary */}
              {cartItems.length > 0 && (
                <div className="p-4 sm:p-6 border-t border-slate-100 bg-white space-y-3 sm:space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm font-semibold text-slate-600">
                      <span>Estimated Subtotal</span>
                      <span className="font-bold text-slate-900 text-base">AED {cartSubtotal.toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                      Enquire with all {cartItems.length} cart {cartItems.length === 1 ? "item" : "items"} via WhatsApp or Email
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleWhatsAppEnquiry}
                      className="py-2.5 sm:py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
                    >
                      <BsWhatsapp size={14} />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleEmailEnquiry}
                      disabled={emailSending}
                      className="py-2.5 sm:py-3 px-3 rounded-xl bg-[#364f85] hover:bg-[#2b3e6b] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#364f85]/20 transition cursor-pointer disabled:opacity-60"
                    >
                      <BsEnvelope size={14} />
                      <span>{emailSending ? "Sending..." : "Email Enquiry"}</span>
                    </button>
                  </div>

                  <Link
                    to="/cart"
                    onClick={() => setIsDrawerOpen(false)}
                    className="block w-full py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs text-center transition"
                  >
                    View Full Cart
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <CartEmailEnquiryModal
        isOpen={showEmailModal}
        onClose={() => setShowEmailModal(false)}
        cartItems={cartItems}
        cartSubtotal={cartSubtotal}
      />
    </>
  );
}
