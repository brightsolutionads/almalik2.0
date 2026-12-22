import React, { useState } from "react";
import background from "../assets/about1.jpg";
import { toast } from "react-hot-toast";
import { BsWhatsapp, BsSend, BsCheckCircleFill } from "react-icons/bs";
import { motion } from "framer-motion";
import { FaPaperPlane, FaHeadset } from "react-icons/fa6";
import { useSiteConfig } from "../context/SiteConfigContext";

const fadeInUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

export default function Feedback() {
  const { config, getWhatsAppLink } = useSiteConfig();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [mailLoading, setMailLoading] = useState(false);
  const [enquiry, setEnquiry] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});

  // ---------------- WhatsApp ----------------
  const handleWhatsapp = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!name) newErrors.name = "Name is required";
    if (!email) newErrors.email = "Email is required";
    if (!phone) newErrors.phone = "Phone Number is required";
    if (!enquiry) newErrors.enquiry = "Enquiry about is required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const whatsappMessage = `From Al Malik Website \n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nEnquiry About: ${enquiry}\nMessage: ${message}\nFeedback: ${feedback}`;
    const targetWhatsapp = config.whatsapp || config.whatsappWidgetNumber || "";
    const whatsappURL = getWhatsAppLink(whatsappMessage, targetWhatsapp);

    window.open(whatsappURL, "_blank");
    clearForm();
  };

  // ---------------- Email (SendGrid backend) ----------------
  const handleEmailSend = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!name) newErrors.name = "Name is required";
    if (!email) newErrors.email = "Email is required";
    if (!phone) newErrors.phone = "Phone Number is required";
    if (!enquiry) newErrors.enquiry = "Enquiry about is required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setMailLoading(true);
      const res = await fetch("/api/contact/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          enquiry,
          message,
          feedback,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Email sent successfully!");
        clearForm();
      } else {
        toast.error(data.message || "Failed to send email");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Try again later.");
    } finally {
      setMailLoading(false);
    }
  };

  const clearForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setEnquiry("");
    setMessage("");
    setFeedback("");
    setErrors({});
  };

  return (
    <div
      className="relative flex items-center justify-center py-16 md:py-24 bg-fixed bg-center bg-cover overflow-hidden"
      style={{ backgroundImage: `url(${background})` }}
    >
      {/* Overlay styling matching About hero section */}
      <div className="absolute inset-0 bg-slate-950/80" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#003575]/85 via-[#364f85]/65 to-transparent" />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={stagger}
        className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between px-6 lg:px-8 gap-12"
      >
        {/* Left Column Description */}
        <motion.div variants={fadeInUp} className="flex-1 text-white max-w-xl text-start space-y-6">
          <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-[0.25em] uppercase text-white shadow-inner">
            <FaHeadset className="text-sky-300" />
            <span>Al Malik Group</span>
          </span>

          <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight text-white">
            Have a Requirement? <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eb8ff] to-[#a3d4ff]">
              Let’s Talk
            </span>
          </h2>

          <p className="text-slate-200 text-base leading-relaxed font-light">
            Looking for high-quality stationery products or reliable corporate supply solutions?
            Our dedicated team is ready to assist you with customized quotations and prompt support.
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3.5 bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
              <BsCheckCircleFill className="text-sky-400 text-xl shrink-0" />
              <p className="text-sm sm:text-base font-semibold text-slate-100">
                Wide range of premium stationery & office supplies
              </p>
            </div>

            <div className="flex items-center gap-3.5 bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
              <BsCheckCircleFill className="text-sky-400 text-xl shrink-0" />
              <p className="text-sm sm:text-base font-semibold text-slate-100">
                Trusted supply partner for government & enterprise sectors
              </p>
            </div>

            <div className="flex items-center gap-3.5 bg-white/5 border border-white/10 backdrop-blur-sm p-4 rounded-2xl">
              <BsCheckCircleFill className="text-sky-400 text-xl shrink-0" />
              <p className="text-sm sm:text-base font-semibold text-slate-100">
                Quick response & dedicated account support across UAE
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right Column Form */}
        <motion.div
          variants={fadeInUp}
          className="flex-1 bg-gradient-to-b from-white to-slate-50 p-7 sm:p-10 rounded-3xl border border-slate-200/80 shadow-2xl max-w-xl w-full flex flex-col justify-center text-start relative"
        >
          <form className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#364f85] mb-2">
                <FaPaperPlane className="text-[10px]" />
                <span>Quick Inquiry</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Enquire <span className="text-[#364f85]">Now</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">Get custom support from our sales representative.</p>
            </div>

            {/* NAME */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Ahmed Al Mansoori"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors({ ...errors, name: "" });
                }}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
              />
              {errors.name && <p className="text-red-500 text-xs font-semibold mt-1">{errors.name}</p>}
            </div>

            {/* EMAIL & PHONE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                  Your Email *
                </label>
                <input
                  type="email"
                  placeholder="e.g. ahmed@domain.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: "" });
                  }}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                />
                {errors.email && <p className="text-red-500 text-xs font-semibold mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                  Your Phone *
                </label>
                <input
                  type="text"
                  placeholder="e.g. +971 56 123 4567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors({ ...errors, phone: "" });
                  }}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                />
                {errors.phone && <p className="text-red-500 text-xs font-semibold mt-1">{errors.phone}</p>}
              </div>
            </div>

            {/* ENQUIRY */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                Enquiry About *
              </label>
              <select
                value={enquiry}
                onChange={(e) => {
                  setEnquiry(e.target.value);
                  setErrors({ ...errors, enquiry: "" });
                }}
                className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all cursor-pointer shadow-sm"
              >
                <option value="">Select Option</option>
                <option value="Stationery Supplies">Stationery Supplies</option>
                <option value="Contracting & Services">Contracting & Services</option>
                <option value="Wholesale Inquiries">Wholesale Inquiries</option>
                <option value="Other Business">Other Business</option>
              </select>
              {errors.enquiry && <p className="text-red-500 text-xs font-semibold mt-1">{errors.enquiry}</p>}
            </div>

            {/* MESSAGE & FEEDBACK */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                  Message
                </label>
                <textarea
                  rows="3"
                  placeholder="Tell us what you need..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all resize-none shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                  Feedback
                </label>
                <textarea
                  rows="3"
                  placeholder="Your thoughts..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all resize-none shadow-sm"
                />
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-4 pt-3">
              <button
                type="button"
                onClick={handleWhatsapp}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold tracking-wider text-xs uppercase rounded-full shadow-lg shadow-emerald-600/20 active:scale-95 transition-all py-3.5 px-6 flex items-center justify-center gap-2.5 w-full cursor-pointer"
              >
                <BsWhatsapp className="text-base" />
                Send via WhatsApp
              </button>
              <button
                type="button"
                onClick={handleEmailSend}
                disabled={mailLoading}
                className={`w-full py-3.5 px-6 rounded-full font-extrabold tracking-wider text-xs uppercase transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2.5 ${mailLoading
                  ? "bg-slate-400 text-white cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-[#003575] to-[#364f85] hover:opacity-95 text-white shadow-blue-950/20 active:scale-95"
                  }`}
              >
                <BsSend className="text-base" />
                {mailLoading ? "Sending..." : "Send via Email"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}