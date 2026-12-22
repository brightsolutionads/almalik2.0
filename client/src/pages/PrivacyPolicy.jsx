import React from "react";
import { Link } from "react-router-dom";
import {
  BsShieldCheck,
  BsLock,
  BsFileEarmarkText,
  BsGeoAlt,
  BsTelephone,
  BsEnvelope,
  BsWhatsapp,
  BsCheckCircleFill,
  BsArrowLeft,
} from "react-icons/bs";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function PrivacyPolicy() {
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
              <BsShieldCheck /> Legal & Compliance
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-blue-100/80 text-xs sm:text-sm max-w-xl mx-auto">
            Committed to protecting your personal information under UAE Federal Decree-Law No. 45 of 2021 on Personal Data Protection (UAE PDPL).
          </p>
          <p className="text-[11px] text-blue-200/60 font-medium">
            Last Updated: January {currentYear} • Al Malik Group UAE
          </p>
        </div>
      </section>

      {/* Policy Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-10 space-y-8 text-slate-700 text-sm leading-relaxed">
          
          {/* Company Context */}
          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-[#364f85] flex items-start gap-3">
            <BsShieldCheck size={20} className="shrink-0 mt-0.5 text-[#364f85]" />
            <div>
              <strong className="block font-bold text-slate-900 mb-0.5">
                Al Malik Stationery & Office Supplies Trading L.L.C (TRN: 100234891200003)
              </strong>
              <span>
                Operating in Dubai and delivering across all 7 Emirates of the United Arab Emirates. We hold your trust with the highest priority and implement strict technical safeguards to secure your personal data.
              </span>
            </div>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              1. Introduction & Scope
            </h2>
            <p>
              This Privacy Policy explains how <strong>Al Malik Group</strong> ("we", "us", or "our") collects, uses, stores, and protects personal data when you visit our website, register an account, purchase products, or interact with our customer care services.
            </p>
            <p>
              By accessing or using our services, you consent to the data practices outlined in this policy in accordance with applicable laws in the United Arab Emirates.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              2. Personal Data We Collect
            </h2>
            <p>We collect information necessary to fulfill orders and provide dependable customer service:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li><strong>Contact Information:</strong> Full name, email address, and UAE telephone/mobile numbers.</li>
              <li><strong>Delivery Address:</strong> UAE Emirate (Dubai, Abu Dhabi, Sharjah, Ajman, RAK, UAQ, Fujairah), area, building name, flat/office number, and nearby landmarks.</li>
              <li><strong>Order History & Invoices:</strong> Order numbers (e.g. AM0001), item snapshots, pricing breakdowns, 5% UAE VAT computations, and payment status.</li>
              <li><strong>Technical & Account Data:</strong> Authentication credentials, IP address, device type, browser information, and session data.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              3. Purpose of Processing
            </h2>
            <p>Your personal information is processed strictly for legitimate commercial purposes, including:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li>Processing, verifying, and dispatching your orders directly to your UAE address.</li>
              <li>Issuing official UAE Tax Invoices compliant with Federal Tax Authority (FTA) requirements.</li>
              <li>Sending order status milestones, courier tracking links, and cancellation or refund receipts via email.</li>
              <li>Providing dedicated WhatsApp and telephone customer support.</li>
              <li>Preventing unauthorized transactions and ensuring platform security.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              4. Payment Security & Card Data Protection
            </h2>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs leading-relaxed space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <BsLock className="text-emerald-600" />
                <span>Zero Card Storage Guarantee</span>
              </div>
              <p>
                All online card payments are processed securely through PCI-DSS compliant payment gateways utilizing 256-bit SSL encryption. <strong>Al Malik Group does not store, process, or view your sensitive card numbers or CVV codes on our servers.</strong>
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              5. Third-Party Sharing & Logistics Partners
            </h2>
            <p>
              We do not sell, rent, or trade your personal data. We disclose delivery details (recipient name, address, and contact number) solely to vetted courier partners (such as Al Malik Express, Aramex, Fetchr) exclusively for the purpose of package delivery.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              6. Your Rights Under UAE PDPL
            </h2>
            <p>As a data subject in the UAE, you possess statutory rights regarding your personal information:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you.</li>
              <li><strong>Right to Rectification:</strong> Update or correct your addresses and account details via your profile page.</li>
              <li><strong>Right to Erasure:</strong> Request the deletion of your account and personal records where statutory retention obligations permit.</li>
              <li><strong>Right to Withdraw Consent:</strong> Opt out of non-essential communications at any time.</li>
            </ul>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              7. Cookies & Local Storage
            </h2>
            <p>
              We use essential cookies and browser local storage to maintain your active shopping cart, preserve your authentication state, and remember your site preferences. You may disable cookies through your browser settings, though certain checkout functionalities may be impaired.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-2 h-6 bg-[#364f85] rounded-full inline-block"></span>
              8. Contact Our Privacy Office
            </h2>
            <p className="text-xs text-slate-600">
              For any questions or data rights requests, please contact our administrative desk:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">Telephone</span>
                <a href={`tel:${(config.phone || "").replace(/[^0-9+]/g, '')}`} className="font-bold text-[#364f85]">
                  {config.phone}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">Email / Support</span>
                <a href={`mailto:${config.supportEmail || config.email || "support@almalik.ae"}`} className="font-bold text-[#364f85]">
                  {config.supportEmail || config.email || "support@almalik.ae"}
                </a>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-400 font-bold block mb-1">Head Office</span>
                <span className="font-bold text-slate-800">Deira, Dubai, UAE</span>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
