import React from "react";
import { Link } from "react-router-dom";
import about1 from "../assets/about1.jpg";
import about2 from "../assets/about1.jpg";
import { FaBuilding, FaHandshake, FaShieldAlt } from "react-icons/fa";
import "swiper/css";
import "swiper/css/navigation";
import Feedback from "../components/Feedback";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { BsGlobe2, BsStarFill } from "react-icons/bs";
import { MdVerified } from "react-icons/md";
import { BrandsSwiper } from "../components/BrandsSwiper";

const fadeInUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const values = [
  {
    icon: <FaBuilding className="w-7 h-7" />,
    title: "Established Since 1973",
    desc: "With more than five decades of experience, Al Malik has grown from a small stationery outlet into a trusted business organization in the UAE.",
  },
  {
    icon: <BsGlobe2 className="w-7 h-7" />,
    title: "Diverse Business Activities",
    desc: "Our group has expanded into stationery, contracting, real estate, air conditioning, and other business activities.",
  },
  {
    icon: <FaHandshake className="w-7 h-7" />,
    title: "Trusted Partnerships",
    desc: "We proudly serve schools, banks, government sectors, private companies, retail premises, and major supermarket chains across the UAE.",
  },
  {
    icon: <FaShieldAlt className="w-7 h-7" />,
    title: "Quality & Customer Satisfaction",
    desc: "We are committed to providing high-quality products, reliable services, and a wide variety of solutions focused on customer satisfaction.",
  },
];

export default function AboutUs() {
  return (
    <>
      <Helmet>
        <title>About Al Malik Groups | UAE Stationery & Business Group</title>

        <meta
          name="description"
          content="Al Malik Groups, established in 1973, is a leading UAE business group specializing in stationery and office supplies, contracting, real estate, air conditioning, and other business activities."
        />

        <link
          rel="canonical"
          href="https://www.almalikgroups.com/about-us"
        />

        <meta
          property="og:title"
          content="About Al Malik Groups | UAE Business Group"
        />

        <meta
          property="og:description"
          content="Established in 1973, Al Malik Groups has grown from a small stationery outlet into a trusted UAE business group serving government, private companies, schools, banks, retail businesses, and more."
        />

        <meta property="og:type" content="website" />

        <meta
          property="og:url"
          content="https://www.almalikgroups.com/about-us"
        />
      </Helmet>

      <div className="bg-slate-50 text-slate-800 overflow-hidden font-sans selection:bg-[#364f85] selection:text-white">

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
                      className="inline-block bg-white/10 border border-white/20 backdrop-blur-sm text-white text-[11px] font-extrabold uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-6"
                    >
                      Based in Dubai, UAE
                    </motion.span>
        
                    <motion.h1
                      variants={fadeInUp}
                      className="text-4xl md:text-6xl font-black text-white leading-tight mb-6"
                    >
                      About{" "}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eb8ff] to-[#a3d4ff]">
                        Al Malik 
                      </span>
                    </motion.h1>
        
                    <motion.p
                      variants={fadeInUp}
                      className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl mx-auto"
                    >
                     A trusted UAE business group with decades of experience across stationery, contracting, real estate, air conditioning and more.
                    </motion.p>
                  </motion.div>
                </div>

        {/* ── WHO WE ARE ── */}
        <section className="py-16 relative bg-white">
          <div className="container mx-auto px-6 w-full">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
            >
              {/* Image Frame */}
              <motion.div variants={fadeInUp} className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden border border-slate-100 bg-slate-100 shadow-2xl group">
                  <img
                    src={about1}
                    alt="Al Malik Establishment"
                    className="w-full h-[480px] object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

                  {/* Overlaid Quote / Badge */}
                  <div className="absolute bottom-6 left-6 right-6 p-6 rounded-2xl bg-white/90 border border-white/60 backdrop-blur-md shadow-lg">
                    <p className="text-sm italic text-slate-700 font-medium">
                      "Built on integrity, commitment, and dedicated service across five decades of UAE growth."
                    </p>
                  </div>
                </div>

                {/* Floating Experience Badge */}
                <div className="absolute -top-6 -right-3 sm:-right-6 bg-gradient-to-br from-[#003575] to-[#364f85] text-white rounded-3xl p-6 shadow-xl flex flex-col items-center justify-center min-w-[140px]">
                  <span className="text-4xl font-black leading-none">50+</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-sky-100 mt-1">
                    Years Legacy
                  </span>
                </div>

                {/* Floating Verified Badge */}
                <div className="absolute -bottom-6 -left-3 sm:-left-6 bg-white border border-slate-200 shadow-xl rounded-2xl px-5 py-3.5 flex items-center gap-3 backdrop-blur-md">
                  <MdVerified className="text-[#364f85] text-2xl shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Verified Trust</p>
                    <p className="text-[11px] text-slate-500">Since 1973</p>
                  </div>
                </div>
              </motion.div>

              {/* Text Narrative Column */}
              <motion.div variants={fadeInUp} className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[#364f85] text-xs font-extrabold uppercase tracking-widest">
                  <FaBuilding className="text-sm" />
                  <span>Who We Are</span>
                </div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight">
                  From a Small Beginning to a{" "}
                  <span className="text-[#364f85]">
                    Trusted Name in UAE
                  </span>
                </h2>

                <div className="space-y-4 text-slate-600 text-base sm:text-lg leading-relaxed font-normal">
                  <p className="p-5 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
                    Based in Dubai, <strong className="text-slate-900 font-bold">Al Malik Establishment</strong> was established in the early seventies under the management and administration of Mr. Ahmed Al Malik. Initially, it began as a small retail and wholesale stationery outlet.
                  </p>
                  <p className="p-5 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
                    Over the years, Al Malik Establishment evolved into one of the major stationery suppliers in the UAE and grew into one of the country's well-known business organizations.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── BRANDS WE DEAL IN ── */}
        <section className="py-8 bg-slate-50 border-y border-slate-200/80">
          <BrandsSwiper />
        </section>

        {/* ── OUR VALUES / WHY CHOOSE US ── */}
        <section className="py-16 bg-white relative">
          <div className="container mx-auto px-6 w-full">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={stagger}
              className="text-center w-full mx-auto mb-16"
            >
              <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-[#364f85] bg-blue-50 border border-blue-100 px-4 py-2 rounded-full mb-4">
                Why Choose Us
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                Exceptional Service &{" "}
                <span className="text-[#364f85]">
                  Unmatched Value
                </span>
              </h2>
              <p className="text-slate-500 mt-4 text-base leading-relaxed">
                Empowering businesses, institutions, and individuals across the region with high standards of reliability and comprehensive enterprise solutions.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeInUp}
                  className="group relative rounded-3xl border border-slate-100 bg-gradient-to-b from-white to-slate-50 p-8 transition-all duration-500 hover:-translate-y-2 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/5 flex flex-col justify-between"
                >
                  <div className="absolute top-0 left-8 right-8 h-1 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 rounded-b-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div>
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#003575] to-[#364f85] text-white shadow-md shadow-blue-900/10 group-hover:scale-110 transition-transform duration-300">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-[#364f85] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 font-normal">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── OUR JOURNEY / TIMELINE ── */}
        <section className="py-24 bg-slate-50 relative">
          <div className="container mx-auto px-6 max-w-7xl">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={stagger}
              className="text-center max-w-5xl mx-auto mb-20"
            >
              <span className="inline-flex text-xs font-extrabold uppercase tracking-[0.25em] text-[#364f85] bg-blue-50 border border-blue-100 px-4 py-2 rounded-full mb-4">
                Our Journey
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900">
                Over <span className="text-[#364f85]">50 Years</span> of Growth & Excellence
              </h2>
              <p className="text-slate-500 mt-4 text-base leading-relaxed">
                From a humble stationery outlet to a diversified business group, Al Malik has built a legacy of trust, quality, and customer satisfaction across the UAE.
              </p>
            </motion.div>

            <div className="relative max-w-6xl mx-auto">
              {/* Central Timeline Bar */}
              <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#003575] via-sky-400 to-blue-600 md:-translate-x-1/2" />

              <motion.div
                variants={stagger}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                className="space-y-12"
              >
                {[
                  {
                    year: "1973",
                    title: "The Beginning",
                    desc: "Al Malik Establishment was founded under the management and administration of Mr. Ahmed Al Malik, beginning as a small retail and wholesale stationery outlet.",
                  },
                  {
                    year: "Growth",
                    title: "Becoming a Major Supplier",
                    desc: "Over the years, Al Malik Establishment grew into one of the major stationery suppliers in the UAE, building a strong reputation among businesses and organizations.",
                  },
                  {
                    year: "Expansion",
                    title: "Diversifying Our Businesses",
                    desc: "The Al Malik Group expanded into several business activities, including Al Malik Contracting Co., Ahmed Al Malik Real Estate, Al Nile Air Conditioning, and more.",
                  },
                  {
                    year: "Today",
                    title: "Serving Across the UAE",
                    desc: "Today, Al Malik continues to provide quality products and services to schools, banks, government sectors, private companies, retail premises, and major supermarket chains.",
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    variants={fadeInUp}
                    className={`relative flex items-center ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                      }`}
                  >
                    {/* Timeline Node */}
                    <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-white border-4 border-[#364f85] shadow-md" />
                    </div>

                    {/* Timeline Card */}
                    <div
                      className={`w-full md:w-[45%] ml-14 md:ml-0 ${i % 2 === 0 ? "md:mr-auto" : "md:ml-auto"
                        }`}
                    >
                      <div className="group relative bg-white border border-slate-200/80 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-300">
                        <span className="inline-flex items-center px-4 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#364f85] text-xs font-black tracking-widest uppercase mb-4">
                          {item.year}
                        </span>

                        <h3 className="text-xl font-extrabold text-slate-900 mb-3 group-hover:text-[#364f85] transition-colors">
                          {item.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-600 font-normal">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── MISSION STATEMENT & CTA ── */}
        <section className="py-24 bg-gradient-to-br from-[#003575] via-[#364f85] to-sky-900 relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl pointer-events-none" />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeInUp}
            className="container mx-auto px-6 relative z-10 text-center max-w-6xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-8 text-yellow-300 shadow-inner backdrop-blur-sm">
              <BsStarFill className="text-2xl" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-6">
              A Legacy Built on{" "}
              <span className="text-sky-200">
                Trust & Excellence
              </span>
            </h2>

            <p className="text-sky-100 text-lg leading-relaxed mb-10 font-light max-w-3xl mx-auto">
              Since 1973, Al Malik Establishment has been committed to delivering
              quality products and dependable services while building lasting
              relationships with customers, businesses, and organizations across the UAE.
            </p>

            <Link
              to="/contact"
              className="inline-flex items-center gap-3 bg-white hover:bg-sky-50 text-[#003575] font-extrabold text-xs uppercase tracking-widest rounded-full shadow-2xl active:scale-95 transition-all py-5 px-10"
            >
              <span>Get In Touch</span>
              <span>→</span>
            </Link>
          </motion.div>
        </section>

        {/* ── FEEDBACK ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0 }}
          variants={fadeInUp}
          className="bg-white border-t border-slate-100"
        >
          <Feedback />
        </motion.section>

      </div>
    </>
  );
}


