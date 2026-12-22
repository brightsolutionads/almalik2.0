import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  BsQuestionCircle,
  BsSearch,
  BsChevronDown,
  BsTruck,
  BsCreditCard,
  BsShieldCheck,
  BsBoxSeam,
  BsBuildings,
  BsWhatsapp,
  BsTelephone,
  BsEnvelope,
  BsArrowRight,
  BsCheckCircleFill,
  BsClock,
} from "react-icons/bs";
import { useSiteConfig } from "../context/SiteConfigContext";

const FAQ_DATA = [
  {
    category: "Orders & Tracking",
    icon: BsBoxSeam,
    questions: [
      {
        q: "How do I place an order on Al Malik Group?",
        a: "Browse our stationery, office supplies, or technology catalog, add items to your cart, and click 'Proceed to Checkout'. Enter your delivery address in any of the 7 UAE Emirates, review your order breakdown (subtotal, shipping, 5% VAT), and confirm your order.",
      },
      {
        q: "How can I track my order status?",
        a: "You can track your order in real time by logging in and navigating to 'My Orders' (/my-orders). Each order displays live progress tracking (Placed → Processing → Shipped → Delivered). Once dispatched, you will also receive courier waybill details and a direct tracking link.",
      },
      {
        q: "Can I cancel my order after placing it?",
        a: "Yes! If your order has not yet been dispatched (status 'Placed' or 'Processing'), you can request a cancellation directly from your 'My Orders' page by clicking 'Request Cancel' and entering your reason. Once approved by our team, your reserved items will be restocked and any charged amount will be refunded.",
      },
      {
        q: "Can I reorder items from a past purchase?",
        a: "Yes. Every completed or past order on your 'My Orders' list has a convenient 'Reorder' button. Clicking it instantly transfers all available items from that previous invoice back into your active cart.",
      },
    ],
  },
  {
    category: "Shipping & UAE Delivery",
    icon: BsTruck,
    questions: [
      {
        q: "Which Emirates in the UAE do you deliver to?",
        a: "We provide comprehensive door-to-door delivery across all 7 Emirates: Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Umm Al Quwain, and Fujairah.",
      },
      {
        q: "How much is the delivery fee for each Emirate?",
        a: "Standard shipping rates are calculated dynamically based on your selected Emirate: Dubai (AED 15), Sharjah & Ajman (AED 20), Abu Dhabi (AED 25), Ras Al Khaimah & Umm Al Quwain (AED 30), and Fujairah (AED 35).",
      },
      {
        q: "How do I qualify for Free Delivery?",
        a: "Orders with a cart subtotal of AED 200 or higher automatically receive 100% Free Shipping anywhere across the United Arab Emirates. A live progress bar on the cart and checkout page shows exactly how much is needed to unlock free shipping.",
      },
      {
        q: "How long will my order take to arrive?",
        a: "Most orders across Dubai, Sharjah, and Ajman are delivered within 1 to 2 business days. Deliveries to Abu Dhabi, Ras Al Khaimah, Umm Al Quwain, and Fujairah typically take 2 to 3 business days.",
      },
    ],
  },
  {
    category: "Payments, VAT & Refunds",
    icon: BsCreditCard,
    questions: [
      {
        q: "What payment methods are supported?",
        a: "We accept all major Visa and Mastercard Credit and Debit cards. All online card transactions are protected by end-to-end encryption complying with UAE financial security standards.",
      },
      {
        q: "Is UAE VAT included in the prices?",
        a: "All final checkouts clearly itemize the standard 5% UAE VAT in accordance with Federal Tax Authority (FTA) regulations. You will receive an official Tax Invoice displaying our Tax Registration Number (TRN: 100234891200003).",
      },
      {
        q: "How does the refund process work?",
        a: "When an order cancellation is approved, our team initiates a refund to your original payment card. Depending on your bank (e.g. Emirates NBD, ADCB, Mashreq, FAB), the refunded amount typically appears on your bank statement within 3 to 5 business days. You will receive an instant email confirmation once the refund is executed.",
      },
    ],
  },
  {
    category: "Corporate & Bulk Supplies",
    icon: BsBuildings,
    questions: [
      {
        q: "Do you offer bulk supply for schools, government, and businesses?",
        a: "Yes! Since 1973, Al Malik Group has been a primary wholesale and corporate supplier to educational institutions, financial institutions, government departments, and multinational offices across the UAE. Contact our corporate desk for bespoke quotation pricing.",
      },
      {
        q: "Can I receive an official Tax Invoice for business accounting?",
        a: "Yes. Every order generates an official UAE Tax Invoice complete with full line-item breakdowns, VAT computation, company TRN, and customer information suitable for business accounting and tax filing.",
      },
    ],
  },
];

export default function FAQ() {
  const { config, getWhatsAppLink } = useSiteConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openItems, setOpenItems] = useState({});

  const toggleItem = (catIdx, qIdx) => {
    const key = `${catIdx}-${qIdx}`;
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Filter questions based on search query and category
  const filteredData = FAQ_DATA.filter((section) => {
    if (selectedCategory !== "All" && section.category !== selectedCategory) {
      return false;
    }
    return true;
  }).map((section) => {
    const matchingQuestions = section.questions.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
      );
    });
    return { ...section, questions: matchingQuestions };
  }).filter((section) => section.questions.length > 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0A1F44] via-[#0f2a5c] to-[#0A1F44] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#364f85_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-200 text-xs font-bold uppercase tracking-wider">
            <BsQuestionCircle />
            Help & Customer Support
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-blue-100/80 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Find quick answers regarding our products, UAE delivery across all 7 Emirates, order tracking, returns, and payment options.
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-xl mx-auto">
            <div className="relative">
              <BsSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics (e.g. shipping fee, refund, cancellation, delivery)..."
                className="w-full pl-11 pr-4 py-3.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-2xl text-sm font-medium shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-1 rounded-lg"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {["All", "Orders & Tracking", "Shipping & UAE Delivery", "Payments, VAT & Refunds", "Corporate & Bulk"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#364f85] text-white shadow-md shadow-[#364f85]/20"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQs List */}
        {filteredData.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-md mx-auto">
            <BsQuestionCircle className="text-4xl text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 mb-1">No matching questions found</h3>
            <p className="text-xs text-slate-500 mb-5">
              We couldn't find an answer matching "{searchQuery}". Reach out to our customer care team directly!
            </p>
            <a
              href={getWhatsAppLink(`Hello! I have a question regarding: ${searchQuery}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition"
            >
              <BsWhatsapp />
              Ask on WhatsApp
            </a>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredData.map((section, catIdx) => {
              const IconComp = section.icon;
              return (
                <div key={section.category} className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
                  {/* Category Header */}
                  <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-100 flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#364f85]/10 text-[#364f85] flex items-center justify-center font-bold">
                      <IconComp size={18} />
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900">
                        {section.category}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {section.questions.length} question{section.questions.length > 1 ? "s" : ""} in this section
                      </p>
                    </div>
                  </div>

                  {/* Accordion Questions */}
                  <div className="divide-y divide-slate-100">
                    {section.questions.map((item, qIdx) => {
                      const isOpen = !!openItems[`${catIdx}-${qIdx}`];
                      return (
                        <div key={item.q} className="transition-colors hover:bg-slate-50/50">
                          <button
                            type="button"
                            onClick={() => toggleItem(catIdx, qIdx)}
                            className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                          >
                            <span className="text-sm font-bold text-slate-900 flex items-center gap-2.5">
                              <span className="text-[#364f85] font-extrabold text-xs">Q:</span>
                              {item.q}
                            </span>
                            <span
                              className={`p-1.5 rounded-lg bg-slate-100 text-slate-500 shrink-0 transition-transform duration-200 ${
                                isOpen ? "rotate-180 bg-[#364f85] text-white" : ""
                              }`}
                            >
                              <BsChevronDown size={12} />
                            </span>
                          </button>

                          {isOpen && (
                            <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed ps-10 border-t border-slate-100/60 bg-blue-50/20">
                              <p className="pt-3">{item.a}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── STILL NEED HELP? QUICK CONTACT BANNER ── */}
        <div className="mt-14 bg-gradient-to-r from-[#0A1F44] to-[#1e3a6c] text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-400/10 to-transparent pointer-events-none"></div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-7 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
                <BsCheckCircleFill size={10} /> Live Customer Support
              </span>
              <h3 className="text-2xl sm:text-3xl font-black font-heading">
                Still have questions or need assistance?
              </h3>
              <p className="text-blue-100/80 text-xs sm:text-sm leading-relaxed">
                Our support team is available {config.workingHours || "Mon - Sat: 9:00 AM - 8:00 PM"} to assist with order inquiries, product recommendations, or corporate supplies.
              </p>
            </div>

            <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col gap-3 justify-end">
              <a
                href={getWhatsAppLink("Hello! I need assistance with an order on Al Malik Group.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-emerald-900/30 text-center"
              >
                <BsWhatsapp size={16} />
                <span>WhatsApp Customer Care</span>
              </a>

              <a
                href={`tel:${(config.phone || "").replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition border border-white/15 text-center"
              >
                <BsTelephone size={15} />
                <span>Call {config.phone}</span>
              </a>

              <a
                href={`mailto:${config.supportEmail || config.email || "support@almalik.ae"}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition border border-white/15 text-center"
              >
                <BsEnvelope size={15} />
                <span>Email {config.supportEmail || config.email}</span>
              </a>

              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 text-xs text-blue-200 hover:text-white font-semibold transition text-center pt-1"
              >
                <span>Submit an inquiry form</span>
                <BsArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
