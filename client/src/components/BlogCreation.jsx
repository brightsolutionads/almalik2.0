import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import JoditEditor from "jodit-react";
import Pagination from "./Pagination";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";

import { handleAuthError, checkAuthAndRedirect } from "../utils/authHandler";

export default function BlogCreation() {
  const navigate = useNavigate();
  const formRef = useRef(null)
  const token = localStorage.getItem("adminToken");
  const [loading, setLoading] = useState(false);
  const [totalBlogs, setTotalBlogs] = useState(0);
  const editor = useRef(null);
  const [blogs, setBlogs] = useState([]);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [form, setForm] = useState({
    title: "",
    description: "",
    content: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
 
  // Editor toolbar config
  const editorConfig = {
    readonly: false,
    height: 250,
    buttons: [
      "bold",
      "italic",
      "underline",
      "|",
      "ul",
      "ol",
      "|",
      "link",
      "|",
      "undo",
      "redo",
    ],
    toolbarAdaptive: false,
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false,
    askBeforePasteHTML: false,
    askBeforePasteFromWord: false,
    defaultActionOnPaste: "insert_clear_html",
    pastePlain: false,
    pasteFromWordRemoveStyles: false,
    uploader: { insertImageAsBase64URI: true },
  };

  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchBlogs();
  }, [currentPage, token]);

  const fetchBlogs = async () => {
    try {
      const res = await fetch(`/api/blogs?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch blogs");
      const data = await res.json();
      setBlogs(data.blogs);
      setTotalBlogs(data.totalBlogs);
    } catch (err) {
      toast.error(err.message || "Failed to fetch blogs");
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("Image must be less than 5MB");
      e.target.value = "";
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files allowed");
      e.target.value = "";
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.content) {
      return toast.error("All fields are required");
    }

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("content", form.content);
    if (image) formData.append("image", image);

    try {
      setLoading(true);
      const url = editId ? `/api/blogs/${editId}` : "/api/blogs/add";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Operation failed");

      toast.success(editId ? "Blog Updated" : "Blog Added");

      setForm({ title: "", description: "", content: "" });
      setImage(null);
      setPreview("");
      setEditId(null);

      fetchBlogs();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (blog) => {
    setEditId(blog._id);
    setForm({
      title: blog.title,
      description: blog.description,
      content: blog.content,
    });
    setPreview(blog.image || "");
    setCurrentPage(1); // optional: reset pagination
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this blog?")) return;
    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Deleted successfully");
      fetchBlogs();
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen" ref={formRef}>
      <div className="max-w-2xl me-auto mb-4">
        <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
          Blog Creation
        </h2>
        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
          Add blogs with all the details.
        </p>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow mb-4"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editId ? "Update Blog" : "Add Blog"}
        </h2>

        <div className="space-y-6 mb-6">
          <div>
            <label className="saas-label">Title</label>
            <input
              name="title"
              placeholder="Enter blog title"
              value={form.title}
              onChange={handleChange}
              className="saas-input"
            />
          </div>

          <div>
            <label className="saas-label">Short Description</label>
            <textarea
              name="description"
              placeholder="A brief summary of the blog post"
              value={form.description}
              onChange={handleChange}
              rows="3"
              className="saas-input"
            />
          </div>
        </div>

        <div>
          <label className="saas-label">Content</label>
          <JoditEditor
            ref={editor}
            value={form.content}
            config={editorConfig}
            onBlur={(newContent) =>
              setForm((prev) => ({ ...prev, content: newContent }))
            }
          />
        </div>

        <div className="mt-6 mb-6">
          <label className="saas-label mb-2 block">Blog Image</label>
          {/* ── Drop zone ── */}
          <label
            htmlFor="car-images"
            className="flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 py-8 px-4 cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all group"
          >
            <svg className="w-10 h-10 text-gray-400 group-hover:text-green-400 transition-colors mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-sm font-medium text-gray-600 group-hover:text-green-600">
              Click to upload images
            </p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP — max 3 MB each</p>
            <input
              id="car-images"
              multiple
              className="hidden"
              type="file"
              accept="image/*"
              onChange={handleImage}
            />
            </label>
          
            {preview && (
              <img src={preview} alt="preview" className="w-72 mb-4 rounded mt-4" />
            )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button type="submit" className={`btn-primary w-full ${loading ? "opacity-70 cursor-not-allowed" : ""}`}>
            {editId ? "Update Blog" : "Add Blog"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({ title: "", description: "", content: "" });
                setPreview("");
                setImage(null);
              }}
              className="btn-secondary w-full"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* BLOG TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
         <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Image</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Title</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Description</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Date</th>
              <th className="px-5 py-3 text-left font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {blogs.length > 0 ? (
              blogs.map((blog) => (
                <tr key={blog._id}  className="hover:bg-gray-50 transition">
                  
                  <td className="px-5 py-3">
                    <img
                      src={blog.image || "/placeholder.png"}
                      className="h-14 w-20 rounded-lg object-cover"
                      alt={blog.title}
                    />
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-800">{blog.title.slice(0, 40) + (blog.title.length > 40 ? "..." : "")}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{blog.description.slice(0, 70) + (blog.description.length > 70 ? "..." : "")}</td>
                  <td className="px-5 py-3 font-medium text-gray-800">{new Date(blog.createdAt).toLocaleDateString()}</td>
                  <td className="space-x-2">
                    <button
                      onClick={() => handleEdit(blog)}
                      className="rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
                    >
                      <BsPencilFill />
                    </button>
                    <button
                      onClick={() => handleDelete(blog._id)}
                      className="rounded-lg bg-red-50 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
                    >
                      <BsTrashFill />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-4 text-gray-600">
                  No blogs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={currentPage}
          totalItems={totalBlogs}
          itemsPerPage={itemsPerPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
}
