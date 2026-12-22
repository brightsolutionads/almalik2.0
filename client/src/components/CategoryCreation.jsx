import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import Pagination from "./Pagination";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";

import { handleAuthError, checkAuthAndRedirect } from "../utils/authHandler";

export default function CategoryCreation() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState([]);
  const [section, setSection] = useState([]);
  const [searchQuery, setSearchQuery] = useState({ categoryName: "", sectionId: "" });
  const [totalCategory, setTotalCategory] = useState(0);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const formRef = useRef(null)
  const [form, setForm] = useState({
    name: "",
    sectionId: "",
  });

  // FETCH CATEGORIES
  const fetchCategory = async (page = currentPage, query = searchQuery) => {
    try {
      const res = await fetch(`/api/category?page=${page}&limit=${itemsPerPage}&categoryName=${query.categoryName}&sectionId=${query.sectionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch category");
      const data = await res.json();
      setCategory(Array.isArray(data.data) ? data.data : []);
      setTotalCategory(data.totalCategories);
    } catch (err) {
      toast.error(err.message || "Failed to fetch category");
    }
  };

  // FETCH SECTION
  const fetchSection = async () => {
    try {
      const res = await fetch(`/api/section`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch section");
      const data = await res.json();
      setSection(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      toast.error(err.message || "Failed to fetch section");
    }
  };

  // AUTH CHECK + FETCH
  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchCategory(currentPage, searchQuery);
    fetchSection();
  }, [currentPage, searchQuery, token, navigate]);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ADD / UPDATE REVIEW
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.sectionId) {
      toast.error("All fields are required!");
      return;
    }

    try {
      setLoading(true)
      const url = editId ? `/api/category/${editId}` : "/api/category/add";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          sectionId: form.sectionId,
        }),
      });

      if (handleAuthError(res, navigate)) return;
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Operation failed");

      toast.success(editId ? "Category updated!" : "Category added!");
      setForm({ name: "", sectionId: "" });
      setEditId(null);
      fetchCategory();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
    finally {
      setLoading(false)
    }
  };

  // EDIT CATEGORY
  const handleEdit = (cat) => {
    setEditId(cat._id);
    setForm({
      name: cat.name,
      sectionId: typeof cat.sectionId === "object" ? cat.sectionId?._id : cat.sectionId || "",
    });
    setCurrentPage(1);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // DELETE CATEGORY
  const handleDelete = async (id) => {
    if (!window.confirm("Delete category?")) return;
    try {
      const res = await fetch(`/api/category/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Delete failed");
      toast.success(data.message || "Category deleted!");
      fetchCategory();
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  const clearSearchQuery = () => {
    setSearchQuery({ categoryName: "", sectionId: "" })
    setCurrentPage(1)
  }

  return (
    <div className="p-1 bg-gray-100 min-h-screen" ref={formRef}>
      <div className="max-w-2xl me-auto mb-4">
        <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
          Category Creation
        </h2>
        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
          Add category with the following details.
        </p>
      </div>

      {/* FORM */}
      <form

        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow mb-10"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editId ? "Update Review" : "Add Review"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <div>
            <label className="saas-label">Section</label>
            <select
              name="sectionId"
              value={form.sectionId}
              onChange={handleChange}
              className="saas-input"
            >
              <option value="">Select Section</option>
              {section.map((section) => (
                <option key={section._id} value={section._id}>{section.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mt-6 ">
          <button type="submit" className={`${loading ? "cursor-not-allowed" : "cursor-pointer"} btn-primary w-full`}>
            {editId ? "Update Category" : "Add Category"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({ name: "" });
              }}
              className="btn-secondary w-full"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* TABLE */}
      <div className="mb-4">

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <div className="text-gray-500 ">
            Total Categories: <span className="font-semibold text-gray-800">{totalCategory}</span>
          </div>
          <div className="w-full flex-1">
            <label htmlFor="categoryName" className="saas-label">Search Category</label>
            <input type="text" placeholder="Search Category" className="saas-input" value={searchQuery.categoryName} onChange={(e) => { setCurrentPage(1); setSearchQuery({ ...searchQuery, categoryName: e.target.value }) }} />
          </div>
          <div className="w-full flex-1">
            <label htmlFor="sectionId" className="saas-label">Search Section</label>
            <select className="saas-input" value={searchQuery.sectionId} onChange={(e) => { setCurrentPage(1); setSearchQuery({ ...searchQuery, sectionId: e.target.value }) }}>
              <option value="">All Sections</option>
              {section.map((section) => (
                <option key={section._id} value={section._id}>{section.name}</option>
              ))}
            </select>
          </div>
          {searchQuery.categoryName || searchQuery.sectionId ? (
            <button
              onClick={clearSearchQuery}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Name</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Section</th>
                <th className="px-5 py-3 text-center font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {category.length > 0 ? (category.map((category) => (
                <tr key={category._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-800">
                    {category.name}
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-800">
                    {category.sectionId?.name || "-"}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
                      >
                        <BsPencilFill />
                      </button>
                      <button
                        onClick={() => handleDelete(category._id)}
                        className="rounded-lg bg-red-50 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
                      >
                        <BsTrashFill />
                      </button>
                    </div>
                  </td>
                </tr>
              ))) : <tr>
                <td colSpan={3} className="text-center py-4 text-gray-500">
                  No Categories Found
                </td>
              </tr>}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={currentPage}
          totalItems={totalCategory}
          itemsPerPage={itemsPerPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
}
