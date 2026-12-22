import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import Pagination from "./Pagination";
import { BsPencilFill, BsTrashFill } from "react-icons/bs";

import { handleAuthError, checkAuthAndRedirect } from "../utils/authHandler";

export default function ReviewCreation() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [editId, setEditId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const formRef = useRef(null)
  const [form, setForm] = useState({
    name: "",
    description: "",
    star: "",
  });

  // AUTH CHECK + FETCH REVIEWS
  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchReviews();
  }, [token, navigate, currentPage]);

  // FETCH REVIEWS
  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/review?page=${currentPage}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch reviews");
      const data = await res.json();
      setReviews(Array.isArray(data.data) ? data.data : []);
      setTotalReviews(data.totalReviews);
    } catch (err) {
      toast.error(err.message || "Failed to fetch reviews");
    }
  };

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ADD / UPDATE REVIEW
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.description || !form.star) {
      toast.error("All fields are required!");
      return;
    }

    try {
      setLoading(true)
      const url = editId ? `/api/review/${editId}` : "/api/review/add";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          star: Number(form.star),
        }),
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error(editId ? "Update failed" : "Add failed");

      toast.success(editId ? "Review updated!" : "Review added!");
      setForm({ name: "", description: "", star: "" });
      setEditId(null);
      fetchReviews();
    } catch (err) {
      toast.error(err.message || "Operation failed");
    }
    finally {
      setLoading(false)
    }
  };

  // EDIT REVIEW
  const handleEdit = (review) => {
    setEditId(review._id);
    setForm({
      name: review.name,
      description: review.description,
      star: review.star,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth" })
  };

  // DELETE REVIEW
  const handleDelete = async (id) => {
    if (!window.confirm("Delete review?")) return;
    try {
      const res = await fetch(`/api/review/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Review deleted!");
      fetchReviews();
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="p-1 bg-gray-100 min-h-screen" ref={formRef}>
      <div className="max-w-2xl me-auto mb-4">
        <h2 className="text-2xl md:text-4xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
          Reviews Creation
        </h2>
        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
          Add reviews with the following details.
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
            <label className="saas-label">Stars (1-5)</label>
            <input
              type="number"
              name="star"
              placeholder="Stars (1-5)"
              value={form.star}
              onChange={handleChange}
              className="saas-input"
            />
          </div>

          <div className="mb-3">
            <label className="saas-label">Review Description</label>
            <textarea
              name="description"
              placeholder="Review Description"
              value={form.description}
              onChange={handleChange}
              className="saas-input"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button type="submit" className={`${loading ? "cursor-not-allowed" : "cursor-pointer"} btn-primary w-full`}>
            {editId ? "Update Review" : "Add Review"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({ name: "", description: "", star: "" });
              }}
              className="btn-secondary w-full"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Name</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Description</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Star</th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reviews.map((review) => (
                <tr key={review._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-3 font-medium text-gray-800">
                    {review.name.slice(0, 40) +
                      (review.name.length > 40 ? "..." : "")}
                  </td>
                  <td className="px-5 py-3 text-gray-700">
                    {review.description.slice(0, 70) +
                      (review.description.length > 70 ? "..." : "")}
                  </td>
                  <td className="px-5 py-3 flex">
                    {Array.from({ length: 5 }, (_, i) => {
                      if (i + 1 <= Math.floor(review.star)) {
                        // full star
                        return (
                          <FaStar key={i} className="text-yellow-500 inline" />
                        );
                      } else if (i < review.star) {
                        // half star
                        return (
                          <FaStarHalfAlt
                            key={i}
                            className="text-yellow-500 inline"
                          />
                        );
                      } else {
                        // empty star
                        return (
                          <FaRegStar key={i} className="text-gray-300 inline" />
                        );
                      }
                    })}
                  </td>

                  <td className="space-x-2 py-2">
                    <button
                      onClick={() => handleEdit(review)}
                      className="rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
                    >
                      <BsPencilFill />
                    </button>
                    <button
                      onClick={() => handleDelete(review._id)}
                      className="rounded-lg bg-red-50 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
                    >
                      <BsTrashFill />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <Pagination
          currentPage={currentPage}
          totalItems={totalReviews}
          itemsPerPage={itemsPerPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
}
