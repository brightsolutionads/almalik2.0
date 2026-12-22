import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import Feedback from "../components/Feedback";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { FaArrowLeft, FaCalendarAlt, FaChevronRight, FaArrowUp } from "react-icons/fa";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export default function BlogAndNewsDetails() {
  const { id } = useParams(); // get blog id from URL
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBlog = async () => {
    try {
      const res = await fetch(`/api/blogs/${id}`);
      const data = await res.json();
      setBlog(data);
      setLoading(false);
    } catch (err) {
      toast.error("Failed to fetch blog");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center text-slate-500 font-medium">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-[#364f85] border-t-transparent rounded-full animate-spin" />
          <span>Loading article details...</span>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center text-slate-500 p-6">
        <p className="font-bold text-xl text-slate-800">Article not found.</p>
        <Link
          to="/blog-news"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#003575] to-[#364f85] text-white text-xs font-extrabold uppercase tracking-widest hover:opacity-95 shadow-md transition-all"
        >
          <FaArrowLeft className="text-xs" />
          <span>Go back to Blogs & News</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`${blog.title} | Al Malik Groups`}</title>
        <meta
          name="description"
          content={blog.description || "Read latest insights from Al Malik Groups."}
        />
        <link rel="canonical" href={`https://www.almalikgroups.com/blog-news/${id}`} />
        <meta property="og:title" content={`${blog.title} | Al Malik Groups`} />
        <meta property="og:description" content={blog.description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://www.almalikgroups.com/blog-news/${id}`} />
      </Helmet>

      <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#364f85] selection:text-white pb-20">
        <div className="p-4 sm:p-6 md:p-8 container mx-auto container">

          {/* Breadcrumbs */}
          <nav className="text-slate-400 text-xs font-extrabold uppercase tracking-widest mb-6 flex items-center gap-2 flex-wrap">
            <Link to="/" className="hover:text-[#364f85] transition-colors">
              Home
            </Link>
            <FaChevronRight className="text-[9px]" />
            <Link to="/blog-news" className="hover:text-[#364f85] transition-colors">
              Blogs & News
            </Link>
            <FaChevronRight className="text-[9px]" />
            <span className="text-slate-800 truncate max-w-[200px] sm:max-w-xs">{blog.title}</span>
          </nav>

          {/* Blog Post Card Container */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-200/80"
          >

            {/* Hero Image */}
            <div className="relative h-[280px] sm:h-[400px] md:h-[650px] overflow-hidden">
              <img
                src={blog.image}
                alt={blog.title}
                className="w-full h-full object-cover"
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />

              {/* Hero Content */}
              <div className="absolute bottom-0 left-0 w-full p-6 sm:p-10 md:p-12 space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="inline-block bg-[#364f85] text-white text-[11px] font-extrabold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-md">
                    News & Updates
                  </span>
                  {blog.createdAt && (
                    <span className="text-xs text-slate-300 font-medium flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
                      <FaCalendarAlt className="text-sky-400" />
                      {new Date(blog.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white leading-tight max-w-5xl">
                  {blog.title}
                </h1>
              </div>
            </div>

            {/* Content */}
            <div className="container mx-auto px-6 sm:px-10 py-10">

              {/* Description */}
              {blog.description && (
                <div className="bg-slate-50 border-l-4 border-[#364f85] rounded-r-2xl p-6 mb-10 shadow-sm">
                  <p className="text-base sm:text-lg text-slate-700 leading-relaxed italic font-medium">
                    "{blog.description}"
                  </p>
                </div>
              )}

              {/* Article Content */}
              <div
                className="
                  prose prose-lg max-w-none
                  prose-headings:text-slate-900
                  prose-headings:font-black
                  prose-p:text-slate-700
                  prose-p:leading-8
                  prose-a:text-[#364f85]
                  prose-strong:text-slate-900
                  prose-blockquote:border-[#364f85]
                  prose-blockquote:text-slate-600
                  prose-img:rounded-2xl
                  prose-img:shadow-lg
                "
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              {/* Bottom Actions */}
              <div className="mt-16 pt-8 border-t border-slate-100 flex flex-wrap gap-4 justify-between items-center">
                <Link
                  to="/blog-news"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-slate-200 hover:border-[#364f85] text-slate-700 hover:text-[#364f85] font-extrabold text-xs uppercase tracking-widest transition-all bg-white shadow-sm"
                >
                  <FaArrowLeft className="text-xs" />
                  <span>Back to Blogs & News</span>
                </Link>

                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="w-12 h-12 rounded-full bg-gradient-to-br from-[#003575] to-[#364f85] text-white flex items-center justify-center shadow-lg hover:opacity-95 active:scale-95 transition-all cursor-pointer"
                  title="Scroll to Top"
                >
                  <FaArrowUp className="text-sm" />
                </button>
              </div>

            </div>

          </motion.div>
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
