import { useState } from "react";
import {
  BsWhatsapp,
  BsTelephone,
  BsChatDotsFill,
  BsX,
} from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function ContactWidget() {
  const [open, setOpen] = useState(false);
  const { config, getWhatsAppLink } = useSiteConfig();

  const widgetNumber = config.whatsappWidgetNumber || config.whatsapp || "";
  const message = config.whatsappWidgetMsg || "Hello! I'm reaching out from Al Malik Groups website regarding your products and services.";
  const rawCallNumber = config.floatingCallNumber || config.phone || "";
  const phoneCall = rawCallNumber.replace(/[^0-9+]/g, "");

  return (
    <>
      {/* Contact Card Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-5 z-50 w-[300px]"
          >
            <div className="rounded-3xl bg-white shadow-2xl border border-slate-200/80 overflow-hidden text-start">
              {/* Header */}
              <div className="bg-gradient-to-r from-[#003575] to-[#364f85] p-4 text-white relative">
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-white/10 px-2.5 py-0.5 rounded-full border border-white/20">
                  Al Malik Support
                </span>
                <h3 className="text-sm font-black mt-2 text-white">
                  Need Inquiry or Quote?
                </h3>

                <div className="flex items-center gap-2 text-xs mt-1.5 text-sky-200 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Online & Ready to Help</span>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  Chat directly with our sales representative on WhatsApp or make a phone call for immediate support.
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={getWhatsAppLink(message, widgetNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 transition-all py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-emerald-600/20 active:scale-95"
                  >
                    <BsWhatsapp className="text-sm" />
                    WhatsApp
                  </a>

                  <a
                    href={`tel:${phoneCall}`}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-[#364f85] hover:bg-[#003575] transition-all py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-md shadow-blue-950/20 active:scale-95"
                  >
                    <BsTelephone className="text-sm" />
                    Call Now
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-[60] w-14 h-14 rounded-full flex items-center  justify-center shadow-xl transition-all duration-300 cursor-pointer ${
          open
            ? "bg-slate-800 text-white rotate-90 scale-100"
            : "bg-emerald-600 hover:bg-emerald-500 text-white hover:scale-110 shadow-emerald-600/30"
        }`}
        title="Contact Us"
      >
        {open ? (
          <BsX className="text-white text-3xl" />
        ) : (
          <BsChatDotsFill className="text-white text-xl" />
        )}
      </button>
    </>
  );
}
