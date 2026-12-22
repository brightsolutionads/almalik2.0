import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import Feedback from "../components/Feedback";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import about2 from "../assets/about1.jpg";
import Pagination from "../components/Pagination";
import { FaNewspaper, FaSearch, FaArrowRight, FaCalendarAlt } from "react-icons/fa";

const fadeInUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

export default function BlogsAndNews() {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [sort, setSort] = useState("latest"); // default latest
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState("");
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 6;

  // fetch blogs from backend
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/blogs?sort=${sort}&page=${currentPage}&limit=${itemsPerPage}`);
      const data = await res.json();
      setBlogs(data.blogs || []);
      setTotalBlogs(data.totalBlogs || 0);
      setFilteredBlogs(
        (data.blogs || []).filter((blog) =>
          blog.title.toLowerCase().includes(search.toLowerCase())
        )
      );
    } catch (err) {
      toast.error("Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  // fetch whenever sort changes
  useEffect(() => {
    fetchBlogs();
  }, [sort, currentPage]);

  // filter whenever search changes
  useEffect(() => {
    setFilteredBlogs(
      blogs.filter((blog) =>
        blog.title.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, blogs]);

  return (
    <>
      <Helmet>
        <title>Blogs & News | Al Malik Groups</title>
        <meta
          name="description"
          content="Stay updated with the latest news, stationery insights, corporate announcements, and industry updates from Al Malik Groups."
        />
        <link rel="canonical" href="https://www.almalikgroups.com/blog-news" />
        <meta property="og:title" content="Latest News & Blogs | Al Malik Groups" />
        <meta property="og:description" content="Stationery industry trends, corporate updates, and announcements across UAE." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.almalikgroups.com/blog-news" />
      </Helmet>

      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#364f85] selection:text-white">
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
              <FaNewspaper className="text-sm" />
                <span>Industry Insights</span>
            </motion.span>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl font-black text-white leading-tight mb-6"
            >
              Blogs &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5eb8ff] to-[#a3d4ff]">
                News
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-gray-300 text-base md:text-lg leading-relaxed max-w-2xl mx-auto"
            >
              Explore insights, industry updates, product announcements, and news from Al Malik Establishment & General Enterprises.
            </motion.p>
          </motion.div>
        </div>

        <div className="container mx-auto px-6 mt-10">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Sidebar Filter */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeInUp}
              className="w-full lg:w-72 bg-gradient-to-b from-white to-slate-50 p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-6 lg:sticky lg:top-32"
            >
              <div>
                <label className="text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2 flex items-center gap-2">
                  <FaSearch className="text-[#364f85]" />
                  Search Articles
                </label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title..."
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-widest text-slate-700 mb-2">
                  Sort By
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10 transition-all cursor-pointer shadow-sm font-medium"
                >
                  <option value="latest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </motion.div>

            {/* Articles Grid */}
            <div className="flex-1 w-full space-y-8">
              {loading ? (
                <div className="grid grid-cols-1 gap-8">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="flex flex-col md:flex-row bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm animate-pulse"
                    >
                      <div className="md:w-80 lg:w-96 h-64 md:h-56 bg-slate-200 shrink-0" />
                      <div className="flex-1 p-7 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="w-28 h-5 bg-slate-200 rounded-full" />
                          <div className="w-3/4 h-7 bg-slate-200 rounded-lg" />
                          <div className="w-full h-4 bg-slate-200 rounded-md" />
                          <div className="w-5/6 h-4 bg-slate-200 rounded-md" />
                        </div>
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <div className="w-24 h-4 bg-slate-200 rounded-md" />
                          <div className="w-28 h-9 bg-slate-200 rounded-full" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredBlogs.length > 0 ? (
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.1 }}
                  variants={stagger}
                  className="grid grid-cols-1 gap-8"
                >
                  {filteredBlogs.map((blog) => (
                    <motion.div
                      key={blog._id}
                      variants={fadeInUp}
                      className="group flex flex-col md:flex-row bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-sky-200 transition-all duration-500"
                    >
                      <Link
                        to={`${blog._id}`}
                        className="md:w-80 lg:w-96 h-64 md:h-auto overflow-hidden shrink-0 relative"
                      >
                        <img
                          src={blog.image}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent md:hidden" />
                      </Link>

                      <div className="flex-1 p-7 flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#364f85] text-[11px] font-extrabold tracking-widest uppercase">
                              News & Updates
                            </span>
                          </div>

                          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug group-hover:text-[#364f85] transition-colors line-clamp-2">
                            <Link to={`${blog._id}`}>
                              {blog.title}
                            </Link>
                          </h2>

                          <p className="mt-3 text-slate-600 text-sm leading-relaxed line-clamp-3 font-normal">
                            {blog.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                            <FaCalendarAlt className="text-[#364f85]" />
                            {new Date(blog.createdAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>

                          <Link
                            to={`${blog._id}`}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#003575] to-[#364f85] text-white text-xs font-extrabold uppercase tracking-widest hover:opacity-95 shadow-md shadow-blue-950/10 active:scale-95 transition-all"
                          >
                            <span>Read More</span>
                            <FaArrowRight className="text-[10px]" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
                  <p className="text-slate-500 font-medium">No articles found matching search criteria.</p>
                </div>
              )}

              <div className="pt-4">
                <Pagination totalItems={totalBlogs} currentPage={currentPage} itemsPerPage={itemsPerPage} setCurrentPage={setCurrentPage} />
              </div>
            </div>
          </div>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0 }}
          variants={fadeInUp}
          className="mt-16 bg-white border-t border-slate-100"
        >
          <Feedback />
        </motion.div>
      </div>
    </>
  );
}

