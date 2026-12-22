import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { BsEnvelope, BsX } from "react-icons/bs";
import { useCart } from "../context/CartContext";
import { sendCartEmailEnquiry } from "../utils/cartEnquiry";

export default function CartEmailEnquiryModal({
  isOpen,
  onClose,
  cartItems = [],
  cartSubtotal = 0,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { clearCart, setIsDrawerOpen } = useCart();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      toast.error("Please enter your name, phone number, and email");
      return;
    }

    try {
      setLoading(true);
      await sendCartEmailEnquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        cartItems,
        cartSubtotal,
      });
      await clearCart({ silent: true });
      setIsDrawerOpen(false);
      toast.success("Cart enquiry sent via email! Our team will contact you shortly.");
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to send enquiry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-[#003575] to-[#364f85] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
              <BsEnvelope className="text-lg" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight">Email Cart Enquiry</h3>
              <p className="text-[11px] text-blue-100">
                Includes {cartItems.length} {cartItems.length === 1 ? "product" : "products"} from your cart
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <BsX size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+971 5X XXX XXXX"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Additional Note (Optional)
            </label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Any quantity details, delivery Emirate, or questions..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#364f85] focus:ring-1 focus:ring-[#364f85]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2a4073] text-white text-xs font-bold shadow transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Email Enquiry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
