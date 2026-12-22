import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { 
  FaUsers, 
  FaSearch, 
  FaTrash, 
  FaMapMarkerAlt, 
  FaEnvelope, 
  FaPhoneAlt, 
  FaCalendarAlt,
  FaShieldAlt,
  FaCheckCircle
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import { handleAuthError } from "../../utils/authHandler";

export default function UserManagement() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null, loading: false });

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: debouncedSearch,
        page,
        limit: 15,
      });

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch users");

      const data = await res.json();
      setUsers(data.users || []);
      setTotalUsers(data.totalUsers || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to load registered users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token, page, debouncedSearch]);

  const confirmDelete = async () => {
    if (!deleteModal.user) return;
    try {
      setDeleteModal((prev) => ({ ...prev, loading: true }));
      const res = await fetch(`/api/admin/users/${deleteModal.user._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Delete failed");

      toast.success(`User ${deleteModal.user.fullName} deleted`);
      setDeleteModal({ open: false, user: null, loading: false });
      fetchUsers();
    } catch (err) {
      toast.error(err.message || "Failed to delete user");
      setDeleteModal((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="container m-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight ps-2 border-l-[6px] border-[#364f85]">
                Customer Management
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                View registered UAE customer accounts and account status.
              </p>
            </div>

            {/* Total Metric Card */}
            <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-white border border-gray-200 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#364f85] flex items-center justify-center text-lg">
                <FaUsers />
              </div>
              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Registered Customers</p>
                <p className="text-xl font-black text-gray-900">{totalUsers}</p>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search by name, email, or +971 phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 text-sm font-medium focus:bg-white focus:outline-none focus:border-[#364f85] transition"
              />
            </div>

            <p className="text-xs font-semibold text-gray-500">
              Showing page <span className="text-[#364f85] font-bold">{page}</span> of {totalPages}
            </p>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">UAE Mobile</th>
                    <th className="py-4 px-6">Joined Date</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-gray-400 font-medium">
                        Loading registered customers...
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-gray-400 font-medium">
                        {debouncedSearch ? "No registered users match your search." : "No registered customers yet."}
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50/60 transition">
                        {/* Name & Email */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#364f85]/10 text-[#364f85] font-black text-sm flex items-center justify-center shrink-0">
                              {user.fullName ? user.fullName[0].toUpperCase() : "U"}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 leading-tight">{user.fullName}</p>
                              <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                                <FaEnvelope className="text-gray-400 text-[10px]" />
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#364f85] border border-blue-100">
                            <FaPhoneAlt className="text-[10px]" />
                            {user.phone}
                          </span>
                        </td>

                        {/* Joined Date */}
                        <td className="py-4 px-6 text-xs text-gray-500">
                          <span className="flex items-center gap-1.5">
                            <FaCalendarAlt className="text-gray-400 text-[10px]" />
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-AE", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }) : "—"}
                          </span>
                        </td>

                        {/* Delete action */}
                        <td className="py-4 px-6 text-center">
                          <button
                            type="button"
                            onClick={() => setDeleteModal({ open: true, user, loading: false })}
                            className="p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition shadow-sm"
                            title="Delete user"
                          >
                            <FaTrash size={12} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <span className="text-xs font-bold text-gray-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.open && deleteModal.user && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => !deleteModal.loading && setDeleteModal({ open: false, user: null, loading: false })}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-xl mx-auto">
              <FaTrash />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-black text-gray-900">Delete Customer Account</h3>
              <p className="text-xs text-gray-500">
                Are you sure you want to delete <span className="font-bold text-gray-800">{deleteModal.user.fullName}</span> ({deleteModal.user.email})?
              </p>
              <p className="text-[11px] text-red-600 font-semibold mt-1">
                This will deactivate the customer and remove them from registered users.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={deleteModal.loading}
                onClick={() => setDeleteModal({ open: false, user: null, loading: false })}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteModal.loading}
                onClick={confirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-md disabled:opacity-60"
              >
                {deleteModal.loading ? "Deleting..." : "Yes, Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
