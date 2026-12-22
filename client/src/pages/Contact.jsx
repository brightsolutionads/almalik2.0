import React, { useState } from "react";
import { BsWhatsapp, BsSend } from "react-icons/bs";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { FaLocationDot, FaBuilding, FaHeadset, FaPaperPlane } from "react-icons/fa6";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import about2 from "../assets/about1.jpg";
import { useSiteConfig } from "../context/SiteConfigContext";

const fadeInUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

export default function Contact() {
  const { config, getWhatsAppLink } = useSiteConfig();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mailLoading, setMailLoading] = useState(false);
  const [enquiry, setEnquiry] = useState("");
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [errors, setErrors] = useState({});
  const [phone, setPhone] = useState("");

  const handleWhatsapp = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!name) newErrors.name = "Name is required";
    if (!email) newErrors.email = "Email is required";
    if (!enquiry) newErrors.enquiry = "Enquiry type required";
    if (!phone) newErrors.phone = "Phone number is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const whatsappMessage = `From Al Malik Groups Website \n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nEnquiry About: ${enquiry}\nMessage: ${message}\nFeedback: ${feedback}`;
    const targetWhatsapp = config.whatsapp || config.whatsappWidgetNumber || "";
    const whatsappURL = getWhatsAppLink(whatsappMessage, targetWhatsapp);

    window.open(whatsappURL, "_blank");

    setName("");
    setEmail("");
    setEnquiry("");
    setMessage("");
    setFeedback("");
  };

  const handleEmailSend = async (e) => {
    e.preventDefault();

    const newErrors = {};

    if (!name) newErrors.name = "Name is required";
    if (!email) newErrors.email = "Email is required";
    if (!enquiry) newErrors.enquiry = "Enquiry type required";
    if (!phone) newErrors.phone = "Phone number is required";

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
        setName("");
        setEmail("");
        setPhone("");
        setEnquiry("");
        setMessage("");
        setFeedback("");
      } else {
        toast.success(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong");
    } finally {
      setMailLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Us | Al Malik Groups</title>
        <meta
          name="description"
          content="Contact Al Malik Groups for inquiries, pricing, and availability across UAE."
        />
        <link rel="canonical" href="https://www.almalikgroups.com/contact" />
        <meta property="og:title" content="Contact Al Malik Groups" />
        <meta property="og:description" content="Get in touch with our sales team across UAE." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.almalikgroups.com/contact" />
      </Helmet>

      <div className="bg-slate-50 text-slate-800 overflow-hidden font-sans selection:bg-[#364f85] selection:text-white pb-20">

        {/* ── HERO BANNER ── */}
        <div className="relative min-h-[380px] flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{ backgroundImage: `url(${about2})`, filter: "brightness(0.3)" }}
          />
          {/* Blue gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#003575]/80 via-[#364f85]/60 to-transparent" />

          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="relative z-10 text-center px-4 max-w-5xl mx-auto"
          >
            <motion.span
              variants={fadeInUp}
              className="inline-flex gap-2 bg-white/10 border border-white/20 backdrop-blur-sm text-white text-[11px] font-extrabold uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-6"
            >
              <FaHeadset className="text-sm" />
                <span>Get In Touch</span>
            </motion.span>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl font-black text-white leading-tight mb-6"
            >
              Contact{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eb8ff] to-[#a3d4ff]">
                Us
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl mx-auto"
            >
              We are here to assist with all your stationery and enterprise requirements. Reach out with any questions or inquiries — our team is ready to help.
            </motion.p>
          </motion.div>
        </div>


        {/* ── BRANCHES SECTION ── */}
        <section className="py-16 container mx-auto px-6 container space-y-16">

          {/* Branch 1: AGE */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="space-y-6"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#003575] to-[#364f85] text-white flex items-center justify-center shadow-md">
                <FaBuilding className="text-lg" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Al Malik General Enterprises <span className="text-[#364f85]">(AGE)</span>
              </h2>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col gap-5">
                {/* Location Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaLocationDot className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Our Location</h3>
                    <p className="text-sm font-semibold text-slate-800 leading-snug block">
                      {config.address}
                    </p>
                  </div>
                </div>

                {/* Phone Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#003575] to-[#364f85] text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaPhone className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Let's Talk</h3>
                    <a href={`tel:${config.phone.replace(/[^0-9+]/g, '')}`} className="text-base font-bold text-slate-900 hover:text-[#364f85] transition-colors block">
                      {config.phone}
                    </a>
                  </div>
                </div>

                {/* Email Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaEnvelope className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Drop a Line</h3>
                    <a href={`mailto:${config.email}`} className="text-base font-bold text-slate-900 hover:text-[#364f85] transition-colors block">
                      {config.email}
                    </a>
                    {config.supportEmail && config.supportEmail !== config.email && (
                      <a href={`mailto:${config.supportEmail}`} className="text-xs font-semibold text-slate-500 hover:text-[#364f85] transition-colors block mt-0.5">
                        Support: {config.supportEmail}
                      </a>
                    )}
                  </div>
                </div>

                {/* WhatsApp Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/10 group-hover:scale-110 transition-transform duration-300">
                    <BsWhatsapp className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-emerald-600 mb-1">WhatsApp Chat</h3>
                    <a
                      href={getWhatsAppLink("Hello! I am reaching out to Branch 1 from your website.", config.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors block"
                    >
                      {config.whatsapp ? (config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`) : ""}
                    </a>
                  </div>
                </div>
              </div>

              {/* Map Embed */}
              <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-200/80 shadow-md h-full min-h-[300px]">
                <iframe
                  title="Al Malik General Enterprises Location"
                  src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14431.971395471835!2d55.333934!3d25.270826!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f5cc1a17bd8bd%3A0xe0870f3f5d28dff6!2sAl%20Malik%20General%20Enterprises!5e0!3m2!1sen!2sin!4v1786793063302!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  className="w-full h-full min-h-[320px] border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Branch 2: Al Malik Establishment */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="space-y-6 pt-4"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#003575] to-[#364f85] text-white flex items-center justify-center shadow-md">
                <FaBuilding className="text-lg" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Al Malik Establishment
              </h2>
            </motion.div>

            <motion.div variants={fadeInUp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col gap-5">
                {/* Location Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaLocationDot className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Our Location</h3>
                    <p className="text-sm font-semibold text-slate-800 leading-snug block">
                      {config.branch2Address || "Al Muteena Street, Opposite Marco Polo Hotel, Dubai – UAE"}
                    </p>
                  </div>
                </div>

                {/* Phone Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#003575] to-[#364f85] text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaPhone className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Let's Talk</h3>
                    <a href={`tel:${(config.branch2Phone || "").replace(/[^0-9+]/g, '')}`} className="text-base font-bold text-slate-900 hover:text-[#364f85] transition-colors block">
                      {config.branch2Phone || ""}
                    </a>
                  </div>
                </div>

                {/* Email Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-900/10 group-hover:scale-110 transition-transform duration-300">
                    <FaEnvelope className="text-lg" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-[#364f85] mb-1">Drop a Line</h3>
                    <a href={`mailto:${config.branch2Email || "amest@emirates.net.ae"}`} className="text-base font-bold text-slate-900 hover:text-[#364f85] transition-colors block">
                      {config.branch2Email || "amest@emirates.net.ae"}
                    </a>
                  </div>
                </div>

                {/* WhatsApp Card */}
                <div className="group relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-900/10 group-hover:scale-110 transition-transform duration-300">
                    <BsWhatsapp className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-[11px] uppercase font-extrabold tracking-widest text-emerald-600 mb-1">WhatsApp Chat</h3>
                    <a
                      href={getWhatsAppLink("Hello! I am reaching out to Branch 2 from your website.", config.branch2Whatsapp || config.whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-slate-900 hover:text-emerald-600 transition-colors block"
                    >
                      {config.branch2Whatsapp ? (config.branch2Whatsapp.startsWith("+") ? config.branch2Whatsapp : `+${config.branch2Whatsapp}`) : (config.whatsapp ? (config.whatsapp.startsWith("+") ? config.whatsapp : `+${config.whatsapp}`) : "")}
                    </a>
                  </div>
                </div>
              </div>

              {/* Map Embed */}
              <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-200/80 shadow-md h-full min-h-[300px]">
                <iframe
                  title="Al Malik Establishment Location"
                  src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14431.705385450563!2d55.318687!3d25.273063!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f5cb434f3fbdd%3A0x59c7a166b909b682!2sAl%20Malik%20Establishment%20Stationery!5e0!3m2!1sen!2sin!4v1786793206337!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  className="w-full h-full min-h-[320px] border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </motion.div>
          </motion.div>

        </section>

        {/* ── FORM SECTION ── */}
        <section className="container mx-auto px-6 container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={stagger}
            className="bg-gradient-to-b from-white to-slate-50 p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xl relative overflow-hidden"
          >
            <div className="mb-8 space-y-2">
              <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-[#364f85] bg-blue-50 border border-blue-100 px-4 py-1.5 rounded-full">
                <FaPaperPlane className="text-xs" />
                <span>Send Message</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Send Us an <span className="text-[#364f85]">Enquiry</span>
              </h2>
              <p className="text-slate-500 text-sm">Fill out the form below and our dedicated support team will get back to you promptly.</p>
            </div>

            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors({ ...errors, name: "" });
                    }}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs font-semibold mt-1">{errors.name}</p>
                  )}
                </div>

                {/* Enquiry Category */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Enquiry About *
                  </label>
                  <select
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                    value={enquiry}
                    onChange={(e) => {
                      setEnquiry(e.target.value);
                      setErrors({ ...errors, enquiry: "" });
                    }}
                  >
                    <option value="">Select Option</option>
                    <option value="Stationery Supplies">Stationery Supplies</option>
                    <option value="Contracting & Services">Contracting & Services</option>
                    <option value="Wholesale Inquiries">Wholesale Inquiries</option>
                    <option value="Other Business">Other Business</option>
                  </select>
                  {errors.enquiry && (
                    <p className="text-red-500 text-xs font-semibold mt-1">
                      {errors.enquiry}
                    </p>
                  )}
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors({ ...errors, email: "" });
                    }}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs font-semibold mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Your Phone *
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. +971 56 123 4567"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors({ ...errors, phone: "" });
                    }}
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-xs font-semibold mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Message & Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Your Message
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Tell us about your requirement..."
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm resize-none"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                    Your Feedback
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Any thoughts or feedback..."
                    className="w-full px-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm resize-none"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleWhatsapp}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold tracking-wider text-xs uppercase rounded-full shadow-lg shadow-emerald-600/20 active:scale-95 transition-all py-4 px-8 flex items-center justify-center gap-2.5 w-full cursor-pointer"
                >
                  <BsWhatsapp className="text-lg" />
                  Send via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={handleEmailSend}
                  disabled={mailLoading}
                  className={`w-full py-4 px-8 rounded-full font-extrabold tracking-wider text-xs uppercase transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2.5 ${mailLoading
                    ? "bg-slate-400 text-white cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-[#003575] to-[#364f85] hover:opacity-95 text-white shadow-blue-950/20 active:scale-95"
                    }`}
                >
                  <BsSend className="text-base" />
                  {mailLoading ? "Sending Enquiry..." : "Send Enquiry"}
                </button>
              </div>
            </form>
          </motion.div>
        </section>

      </div>
    </>
  );
}

