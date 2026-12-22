import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import Pagination from "./Pagination";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";

import { handleAuthError, checkAuthAndRedirect } from "../utils/authHandler";

export default function SectionCreation() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const [loading, setLoading] = useState(false);
  const [section, setSection] = useState([]);
  const [totalSection, setTotalSection] = useState(0);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const formRef = useRef(null)
  const [form, setForm] = useState({
    name: "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  // AUTH CHECK + FETCH REVIEWS
  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchSection();
  }, [token, navigate, currentPage]);

  // FETCH REVIEWS
  const fetchSection = async () => {
    try {
      const res = await fetch(`/api/section?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch section");
      const data = await res.json();
      setSection(data.data); 
      setTotalSection(data.totalSections);
    } catch (err) {
      toast.error(err.message || "Failed to fetch section");
    }
  };

  // HANDLE FORM INPUTS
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
    if (!form.name) {
      return toast.error("Name is required");
    }

    const formData = new FormData();
    formData.append("name", form.name);
    if (image) formData.append("image", image);

    try {
      setLoading(true);
      const url = editId ? `/api/section/${editId}` : "/api/section/add";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Operation failed");

      toast.success(editId ? "Section Updated" : "Section Added");

      setForm({ name: ""});
      setImage(null);
      setPreview("");
      setEditId(null);

      fetchSection();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (section) => {
    setEditId(section._id);
    setForm({
      name: section.name,
    });
    setPreview(section.image || "");
    setCurrentPage(1); 
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this section?")) return;
    try {
      const res = await fetch(`/api/section/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Delete failed");
      toast.success(data.message || "Deleted successfully");
      fetchSection();
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen" >
      <div className="max-w-2xl me-auto mb-4" ref={formRef}>
        <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
          Section Creation
        </h2>
        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
          Add section with the following details.
        </p>
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow mb-10"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editId ? "Update Section" : "Add Section"}
        </h2>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="saas-label">Name</label>
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              className="saas-input"
            />
          </div>

           <div className="mt-6 mb-6">
          <label className="saas-label mb-2 block">Section Image</label>
          {/* ── Drop zone ── */}
          <label
            htmlFor="section-images"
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
              id="section-images"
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
            {editId ? "Update Section" : "Add Section"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({ name: ""});
                setPreview("");
                setImage(null);
              }}
              className="btn-secondary w-full"
            >
              Cancel Edit
            </button>
          )}
        </div>
        </div>
      </form>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Name</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Image</th>
                <th className="px-5 py-3 text-center font-semibold text-gray-600">Actions</th>
              </tr> 
            </thead>
            <tbody className="divide-y divide-gray-100">
              {section.map((section) => (
                <tr key={section._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-800">
                    {section.name.slice(0, 40) +
                      (section.name.length > 40 ? "..." : "")} 
                  </td>
                  <td className="px-5 py-3">
                    <img
                      src={section.image || "/placeholder.png"}
                      className="h-14 w-20 rounded-lg object-cover"
                      alt={section.title}
                    />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(section)}
                        className="rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
                      >
                        <BsPencilFill />
                      </button>
                      <button
                        onClick={() => handleDelete(section._id)}
                        className="rounded-lg bg-red-50 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
                      >
                        <BsTrashFill />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={currentPage}
          totalItems={totalSection}
          itemsPerPage={itemsPerPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
}
