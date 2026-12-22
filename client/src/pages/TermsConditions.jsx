import React from "react";
import { Link } from "react-router-dom";
import {
  BsFileEarmarkText,
  BsShieldCheck,
  BsTruck,
  BsCreditCard,
  BsArrowLeft,
  BsCheckCircleFill,
  BsBuilding,
  BsTelephone,
  BsEnvelope,
  BsWhatsapp,
} from "react-icons/bs";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function TermsConditions() {
  const { config, getWhatsAppLink } = useSiteConfig();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#0A1F44] via-[#0f2a5c] to-[#0A1F44] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#364f85_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-blue-200 hover:text-white transition mb-2"
          >
            <BsArrowLeft /> Back to Store
          </Link>
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 text-xs font-bold uppercase tracking-wider border border-blue-400/20">
              <BsFileEarmarkText /> Legal & Commercial Terms
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight">
            Terms & Conditions
          </h1>
          <p className="text-blue-100/80 text-xs sm:text-sm max-w-xl mx-auto">
            Governing your access, purchases, delivery, and services provided by Al Malik Group across the United Arab Emirates.
          </p>
          <p className="text-[11px] text-blue-200/60 font-medium">
            Last Updated: January {currentYear} • Al Malik Group UAE
          </p>
        </div>
      </section>

      {/* Terms Body */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-10 space-y-8 text-slate-700 text-sm leading-relaxed">
          
          {/* Legal Notice Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
            <BsShieldCheck size={20} className="shrink-0 text-[#364f85] mt-0.5" />
            <div>
              <strong className="block font-bold text-slate-900 mb-0.5">
                Al Malik Stationery & Office Supplies Trading L.L.C • TRN: 100234891200003
              </strong>
              <span>
                Registered under the Commercial Laws of Dubai, United Arab Emirates. Please read these terms carefully before placing an order or using our online store.
              </span>
            </div>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              1. Acceptance & Eligibility
            </h2>
            <p>
              By accessing our website (almalikgroup.com), registering an account, or placing an order, you confirm that you are at least 18 years of age (or have parental/guardian consent) and possess legal capacity to enter into binding agreements under UAE law.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              2. Products, Pricing & UAE 5% VAT
            </h2>
            <p>
              All prices displayed on the website are in <strong>United Arab Emirates Dirhams (AED)</strong>. In compliance with the UAE Federal Tax Authority (FTA), standard <strong>5% UAE VAT</strong> is computed and itemized at checkout on both product subtotals and applicable shipping fees.
            </p>
            <p className="text-xs text-slate-500">
              We make every effort to display accurate pricing, stock availability, and specifications. In the unlikely event of a pricing or typographic error, we reserve the right to cancel affected orders prior to dispatch with an immediate full refund.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              3. Order Engine & Stock Control
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li>When you submit an order, a unique order number (e.g. <strong>AM0001</strong>) is generated, snapshots of your purchased items and prices are secured, and inventory is atomically decremented.</li>
              <li>An electronic confirmation receipt is automatically dispatched to your registered email address upon checkout completion.</li>
              <li>Official VAT Tax Invoices can be downloaded or printed anytime from your <em>My Orders</em> portal.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              4. UAE Delivery & Shipping Terms
            </h2>
            <div className="space-y-2">
              <p>
                We deliver to all <strong>7 Emirates</strong> across the UAE: Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Umm Al Quwain, and Fujairah.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
                <li><strong>Free Delivery:</strong> Orders meeting our Free Shipping threshold (orders over AED 200) automatically receive AED 0 shipping.</li>
                <li><strong>Standard Rates:</strong> Standard shipping fees are dynamically determined by destination Emirate (Dubai: AED 15, Sharjah/Ajman: AED 20, Abu Dhabi: AED 25, RAK/UAQ: AED 30, Fujairah: AED 35).</li>
                <li><strong>Delivery Timeframes:</strong> Deliveries typically arrive within 1 to 3 business days following order confirmation. Courier tracking waybills are provided upon dispatch.</li>
              </ul>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              5. Order Cancellation & Refund Policy
            </h2>
            <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 text-xs leading-relaxed space-y-2 text-teal-950">
              <div className="flex items-center gap-2 font-bold text-teal-900">
                <BsCheckCircleFill className="text-teal-600" />
                <span>Fair Cancellation & Guaranteed Refund</span>
              </div>
              <p>
                <strong>Cancellation Prior to Dispatch:</strong> Customers can submit a cancellation request through the <em>My Orders</em> portal as long as the order has not been marked as <em>Shipped</em>.
              </p>
              <p>
                <strong>Amount Refunded:</strong> Upon administrator approval, items are returned to inventory, the order status transitions to <strong>Refunded</strong>, and a full refund is credited back to your original payment card. Depending on your bank's clearance process, the funds typically appear in your account within <strong>3 to 5 business days</strong>. A branded refund receipt is emailed upon execution.
              </p>
            </div>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              6. Intellectual Property
            </h2>
            <p>
              All trademarks, trade names, brand imagery, logos, product descriptions, website design, and graphical assets are the proprietary intellectual property of Al Malik Stationery & Office Supplies Trading L.L.C or its respective brand licensors. Unauthorized copying, reproduction, or redistribution is strictly prohibited.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              7. Governing Law & Dispute Jurisdiction
            </h2>
            <p>
              These Terms & Conditions are governed by and construed in accordance with the <strong>Federal Laws of the United Arab Emirates</strong> and the local laws of the <strong>Emirate of Dubai</strong>. Any dispute arising in connection with your purchase or use of the website shall be subject to the exclusive jurisdiction of the Courts of Dubai.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              8. Customer Inquiries & Legal Notices
            </h2>
            <p className="text-xs text-slate-600">
              For any legal or commercial inquiries regarding these terms, reach out to our team:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">Direct Call</span>
                <a href={`tel:${(config.phone || "").replace(/[^0-9+]/g, '')}`} className="font-bold text-[#364f85]">
                  {config.phone}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">WhatsApp</span>
                <a href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-600">
                  {config.whatsapp ? (config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`) : ""}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">Official & Support Email</span>
                <a href={`mailto:${config.supportEmail || config.email || "support@almalik.ae"}`} className="font-bold text-[#364f85]">
                  {config.supportEmail || config.email || "support@almalik.ae"}
                </a>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
