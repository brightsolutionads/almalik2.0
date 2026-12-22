import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import AdminSidebar from "../../components/AdminSidebar";
import Pagination from "../../components/Pagination";
import { BsEyeFill, BsPencilFill, BsTrashFill } from "react-icons/bs";
import { FaPlus, FaTimes, FaExclamationTriangle } from "react-icons/fa";

import { handleAuthError, checkAuthAndRedirect } from "../../utils/authHandler";

export default function Products() {
  const navigate = useNavigate();
  const token = localStorage.getItem("adminToken");

  const formRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [singleProduct, setSingleProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [filterOptions, setFilterOptions] = useState({ brands: [], colors: [], models: [] });
  const [categories, setCategories] = useState([]);
  const [sections, setSections] = useState([]);
  const [form, setForm] = useState({
    productName: "",
    categoryId: "",
    sectionId: "",
    brand: "",
    quantity: 0,
    model: "",
    price: "",
    color: "",
    featured: false,
    description: "",
    additionalDetails: "",
  });

  const [images, setImages] = useState([]); // new uploads
  const [backendImages, setBackendImages] = useState([]); // existing images
  const [imagePreviews, setImagePreviews] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    brand: "",
    quantity: "",
    categoryId: "",
    sectionId: "",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch all distinct brands & colors for datalists/dropdowns
  const fetchFilterOptions = async () => {
    try {
      const res = await fetch("/api/products/filters", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) return;
      const data = await res.json();
      setFilterOptions({
        brands: data.brands || [],
        colors: data.colors || [],
        models: data.models || [],
      });
    } catch (err) {
      console.log("Failed to fetch filter options:", err);
    }
  };

  const handleView = async (id) => {
    setViewModalOpen(true);
    setSelectedImage(null); // Reset hero image for new product
    try {
      const res = await fetch(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      setSingleProduct(data);
    } catch (err) {
      console.log(err);
      toast.error(err.message || "Failed to fetch product");
    }
  }

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams({
        ...filters,
        page: currentPage,
        limit: itemsPerPage,
      });

      const res = await fetch(`/api/products?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      setProducts(data.products || []);
      setTotalProducts(data.total || 0);
    } catch (err) {
      console.log(err);
      toast.error(err.message || "Failed to fetch products");
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/category?limit=1000", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      setCategories(data.data || []);
    } catch (err) {
      console.log(err);
      toast.error(err.message || "Failed to fetch categories");
    }
  };

  const fetchSections = async () => {
    try {
      const res = await fetch("/api/section", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      setSections(data.data || []);
    } catch (err) {
      console.log(err);
      toast.error(err.message || "Failed to fetch sections");
    }
  };

  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchCategories();
    fetchSections();
  }, []);

  // ✅ Auth check
  useEffect(() => {
    if (!checkAuthAndRedirect(token, navigate)) return;
    fetchProducts();
    fetchFilterOptions();
  }, [navigate, token]);


  // Refetch on filters or page change
  useEffect(() => {
    fetchProducts();
  }, [filters, currentPage]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1); // reset page on filter change
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "sectionId" ? { categoryId: "" } : {}),
    }));
  };
  // File upload & preview
  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    const MAX_FILE_SIZE = 3 * 1024 * 1024; // 5 MB

    const validFiles = [];
    const previews = [];

    files.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        toast.warning(`${file.name} is too large. Max 3MB.`);
      } else {
        validFiles.push(file);
        previews.push(URL.createObjectURL(file));
      }
    });

    if (validFiles.length === 0) return;

    setImages(validFiles);
    setImagePreviews([...backendImages, ...previews]);
  };

  // Set main image
  const handleMainImage = (idx) => {
    if (idx === 0) return;
    const newPreviews = [...imagePreviews];
    [newPreviews[0], newPreviews[idx]] = [newPreviews[idx], newPreviews[0]];
    setImagePreviews(newPreviews);

    if (idx < backendImages.length) {
      const newBackend = [...backendImages];
      [newBackend[0], newBackend[idx]] = [newBackend[idx], newBackend[0]];
      setBackendImages(newBackend);
    } else {
      const newImages = [...images];
      const imgIdx = idx - backendImages.length;
      [newImages[0], newImages[imgIdx]] = [newImages[imgIdx], newImages[0]];
      setImages(newImages);
    }
  };

  // Delete image
  const handleDeleteImage = (idx) => {
    if (idx < backendImages.length) {
      const newBackend = [...backendImages];
      newBackend.splice(idx, 1);
      setBackendImages(newBackend);
    } else {
      const newImages = [...images];
      newImages.splice(idx - backendImages.length, 1);
      setImages(newImages);
    }

    const newPreviews = [...imagePreviews];
    newPreviews.splice(idx, 1);
    setImagePreviews(newPreviews);
  };

  // Submit Add/Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editId && images.length === 0) {
      toast.error("Please select at least one image");
      return;
    }

    const formData = new FormData();

    // New images
    images.forEach((file) => formData.append("images", file));

    // Existing images
    backendImages.forEach((img) => formData.append("existingImages", img));

    // Form fields
    const upperFields = ["brand", "model", "color"];
    Object.entries(form).forEach(([key, value]) => {
      if (typeof value === "boolean") {
        formData.append(key, value.toString());
      } else if (upperFields.includes(key)) {
        formData.append(key, value ? value.toString().toUpperCase() : "");
      } else {
        formData.append(key, value ?? "");
      }
    });

    try {
      setLoading(true);
      const url = editId ? `/api/products/${editId}` : "/api/products/add";
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (handleAuthError(res, navigate)) return;
      if (!res.ok)
        throw new Error(editId ? "Failed to update product" : "Failed to add product");
      const data = await res.json();
      toast.success(editId ? "Product updated successfully" : data.message);

      // Reset form
      setForm({
        productName: "",
        categoryId: "",
        sectionId: "",
        quantity: 0,
        brand: "",
        model: "",
        price: "",
        color: "",
        featured: false,
        description: "",
        additionalDetails: "",
      });
      setImages([]);
      setBackendImages([]);
      setImagePreviews([]);
      setEditId(null);
      setProductModalOpen(false);

      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFeatured = async (id, isFeatured) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ featured: isFeatured }),
      });
      if (handleAuthError(res, navigate)) return;
      if (!res.ok) throw new Error("Failed to update product");
      toast.success("Featured status updated");
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Operation failed");
    }
  };

  // Open Create Product Modal
  const handleOpenCreateModal = () => {
    clearEdit();
    setProductModalOpen(true);
  };

  // Edit product
  const handleEdit = (product) => {
    setEditId(product._id);
    setForm({
      productName: product.productName || "",
      categoryId: product.categoryId?._id || "",
      sectionId: product.sectionId?._id || "",
      quantity: product.quantity || 0,
      brand: product.brand || "",
      model: product.model || "",
      price: product.price || "",
      color: product.color || "",
      featured: product.featured || false,
      description: product.description || "",
      additionalDetails: product.additionalDetails || "",
    });
    setBackendImages(product.images || []);
    setImagePreviews(product.images || []);
    setImages([]);
    setProductModalOpen(true);
  };

  // Clear Edit Data
  const clearEdit = () => {
    setEditId(null);
    setForm({
      productName: "",
      categoryId: "",
      sectionId: "",
      quantity: 0,
      brand: "",
      model: "",
      price: "",
      color: "",
      featured: false,
      description: "",
      additionalDetails: "",
    });
    setBackendImages([]);
    setImagePreviews([]);
    setImages([]);
    setProductModalOpen(false);
  };

  const clearFilters = () => {
    setFilters({
      productName: "",
      brand: "",
      color: "",
      categoryId: "",
      sectionId: "",
    });
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (handleAuthError(res, navigate)) return;
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || (typeof data === "string" ? data : "Delete failed"));
      toast.success(data.message || "Product deleted");
      fetchProducts();
    } catch (err) {
      console.log(err);
      toast.error(err.message || "Delete failed");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />

      {/* RIGHT CONTENT */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="container m-auto" ref={formRef}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl ps-2 border-l-[6px] border-[#364f85] font-extrabold text-gray-900 font-heading tracking-tight">
                  Products Management
                </h2>
                <p className="text-gray-500 text-sm mt-1 leading-relaxed">
                  Manage inventory, pricing, stock levels, and product catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2b3f6c] text-white font-semibold text-sm shadow-md transition-all shrink-0 cursor-pointer"
              >
                <FaPlus className="text-xs" />
                <span>Add New Product</span>
              </button>
            </div>

            {/* Filters */}
            <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">
                  Total Products : {totalProducts}
                </h3>

                <button
                  onClick={clearFilters}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Clear Filters
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">

                <input
                  placeholder="Search product name..."
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="saas-input"
                />

                <select
                  name="brand"
                  value={filters.brand}
                  onChange={handleFilterChange}
                  className="saas-input"
                >
                  <option value="">All Brands</option>
                  {filterOptions.brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>

                <select
                  name="quantity"
                  value={filters.quantity}
                  onChange={handleFilterChange}
                  className="saas-input"
                >
                  <option value="">All Stock Levels</option>
                  <option value="in_stock">In Stock (&gt; 0)</option>
                  <option value="low_stock">Running Low (≤ 10)</option>
                  <option value="critical_stock">Critical Stock (≤ 5)</option>
                  <option value="out_of_stock">Out of Stock (0)</option>
                </select>

                <select
                  name="categoryId"
                  value={filters.categoryId}
                  onChange={handleFilterChange}
                  className="saas-input"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  name="sectionId"
                  value={filters.sectionId}
                  onChange={handleFilterChange}
                  className="saas-input"
                >
                  <option value="">All Sections</option>
                  {sections.map((sec) => (
                    <option key={sec._id} value={sec._id}>
                      {sec.name}
                    </option>
                  ))}
                </select>

              </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">

                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Image
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Name
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Section
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Category
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Brand
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Model
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Quantity
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Status
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-gray-600">
                        Price
                      </th>
                      <th className="px-5 py-3 text-center font-semibold text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>


                  <tbody className="divide-y divide-gray-100">

                    {products.length > 0 ? (
                      products.map((product) => (
                        <tr
                          key={product._id}
                          className="hover:bg-gray-50 transition"
                        >

                          <td className="px-5 py-3">
                            {product.images?.[0] && (
                              <img
                                src={product.images[0]}
                                className="h-12 w-16 rounded-lg object-cover"
                              />
                            )}
                          </td>

                          <td className="px-5 py-3 font-medium text-gray-900">
                            {product.productName.slice(0, 20) + "..."}
                          </td>

                          <td className="px-5 py-3 font-medium text-gray-900">
                            {product.sectionId?.name.slice(0, 10) + "..."}
                          </td>

                          <td className="px-5 py-3 font-medium text-gray-900">
                            {product.categoryId?.name.slice(0, 10) + "..."}
                          </td>

                          <td className="px-5 py-3 text-gray-600">
                            {product.brand.slice(0, 10) + "..." || "-"}
                          </td>

                          <td className="px-5 py-3 text-gray-600">
                            {product.model.slice(0, 10) + "..." || "-"}
                          </td>

                          <td className="px-5 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {Number(product.quantity || 0) <= 0 ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-300 px-2.5 py-0.5 text-xs text-rose-800 font-bold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                                  Out of Stock
                                </span>
                              ) : Number(product.quantity) <= 5 ? (
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-300 px-2.5 py-0.5 text-xs text-red-800 font-bold animate-pulse shadow-2xs"
                                  title="Critical stock alert! Restock immediately."
                                >
                                  <FaExclamationTriangle className="text-red-600 text-[10px]" />
                                  <span>Critical: {product.quantity} left</span>
                                </span>
                              ) : Number(product.quantity) <= 10 ? (
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-2.5 py-0.5 text-xs text-amber-800 font-bold shadow-2xs"
                                  title="Running low! Restock recommended."
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                  <span>Low: {product.quantity} left</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs text-emerald-700 font-semibold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                  <span>{product.quantity} in stock</span>
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-3">
                            <div className="flex gap-2">

                              <select
                                defaultValue={String(product.featured ?? false)}
                                onChange={(e) => handleFeatured(product._id, e.target.value)}
                                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold border-0 outline-none ${product.featured
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-red-100 text-red-700"
                                  }`}
                              >
                                <option value="true">⭐ Featured</option>
                                <option value="false">Not Featured</option>
                              </select>

                            </div>
                          </td>

                          <td className="px-5 py-3">
                            {product.price ? (
                              <div>
                                <span className="text-sm font-bold text-slate-800">
                                  AED {Number(product.price).toFixed(2)}
                                </span>
                                <span className="block text-[10px] text-blue-600 font-semibold">
                                  +5% VAT: AED {(Number(product.price) * 1.05).toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                On Request
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-3">
                            <div className="flex justify-center gap-2">

                              <button
                                onClick={() => handleView(product._id)}
                                className="rounded-lg bg-indigo-50 px-3 py-3 text-sm font-medium text-indigo-600 hover:bg-indigo-100"
                              >
                                <BsEyeFill />
                              </button>

                              <button
                                onClick={() => handleEdit(product)}
                                className="rounded-lg bg-green-50 px-3 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
                              >
                                <BsPencilFill />
                              </button>

                              <button
                                onClick={() => handleDelete(product._id)}
                                className="rounded-lg bg-red-50 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
                              >
                                <BsTrashFill />
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-10 text-center text-red-500"
                        >
                          No Products Found
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>
              </div>

              <Pagination
                currentPage={currentPage}
                totalItems={totalProducts}
                itemsPerPage={itemsPerPage}
                setCurrentPage={setCurrentPage}
              />

            </div>
          </div>
        </div>

      {/* ================= PRODUCT CREATE / EDIT MODAL ================= */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={clearEdit}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl flex flex-col overflow-hidden"
            style={{ maxHeight: "calc(100vh - 2rem)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-900 leading-tight">
                  {editId ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {editId ? "Update existing product details and stock." : "Fill in details to add a new product to inventory."}
                </p>
              </div>
              <button
                type="button"
                onClick={clearEdit}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition text-base font-bold"
              >
                <FaTimes />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Inputs */}
                <div>
                  <label className="saas-label">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="productName"
                    placeholder="Product Name"
                    value={form.productName}
                    onChange={handleChange}
                    className="saas-input"
                    required
                  />
                </div>
                <div>
                  <label className="saas-label">
                    Brand
                  </label>
                  <input
                    type="text"
                    name="brand"
                    placeholder="Brand"
                    value={form.brand.toLocaleUpperCase()}
                    onChange={handleChange}
                    className="saas-input"
                    required
                    list="brand-list"
                    autoComplete="off"
                  />
                  <datalist id="brand-list">
                    {filterOptions.brands.map((brand) => (
                      <option key={brand} value={brand.toLocaleUpperCase()} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="saas-label">
                    Section
                  </label>
                  <select
                    name="sectionId"
                    value={form.sectionId}
                    onChange={handleChange}
                    className="saas-input"
                    required
                  >
                    <option value="">Select Section</option>
                    {sections.map((sec) => (
                      <option key={sec._id} value={sec._id}>{sec.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="saas-label">
                    Category
                  </label>
                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    className="saas-input"
                    required
                  >
                    <option value="">Select Category</option>
                    {(form.sectionId ? categories.filter((cat) => cat.sectionId?._id === form.sectionId) : categories).map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="saas-label">
                    Model
                  </label>
                  <input
                    type="text"
                    name="model"
                    placeholder="Model"
                    value={form.model.toLocaleUpperCase()}
                    onChange={handleChange}
                    className="saas-input"
                    list="model-list"
                    autoComplete="off"
                  />
                  <datalist id="model-list">
                    {filterOptions.models.map((model) => (
                      <option key={model} value={model.toLocaleUpperCase()} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="saas-label">
                    Color
                  </label>
                  <input
                    type="text"
                    name="color"
                    placeholder="Color"
                    value={form.color.toLocaleUpperCase()}
                    onChange={handleChange}
                    className="saas-input"
                    required
                    list="color-list"
                    autoComplete="off"
                  />
                  <datalist id="color-list">
                    {filterOptions.colors.map((color) => (
                      <option key={color} value={color.toLocaleUpperCase()} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="saas-label">
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    placeholder="Quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    className="saas-input"
                    min={0}
                    required
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="saas-label flex items-center">
                    <span>Base Price in AED</span>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">+ 5% VAT</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    placeholder="Enter normal price (e.g. 50.00)"
                    value={form.price}
                    onChange={handleChange}
                    className="saas-input"
                  />
                  {form.price && Number(form.price) > 0 ? (
                    <div className="mt-2.5 p-3 rounded-xl bg-blue-50/60  text-xs space-y-1.5">
                      <div className="flex justify-between pt-1 font-bold text-slate-900">
                        <span>5% VAT:</span>
                        <span className="text-[#364f85]">AED {(Number(form.price) * 1.05).toFixed(2)}</span>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="col-span-4">
                  <label className="saas-label">
                    Description
                  </label>
                  <textarea
                    name="description"
                    placeholder="Comprehensive description of the product, its key benefits, and recommended use..."
                    value={form.description}
                    onChange={handleChange}
                    rows="14"
                    className="saas-input w-full"
                  />
                </div>

                <div className="col-span-4">
                  <label className="saas-label flex items-center justify-between">
                    <span>Additional Information & Technical Specifications</span>
                  </label>
                  <textarea
                    name="additionalDetails"
                    placeholder="Enter technical specifications, dimensions, material, or packaging details (e.g. Key: Value)...&#10;Material: Premium Grade Steel / ABS&#10;Dimensions: 490 x 340 mm&#10;Packaging: Box of 10 Units&#10;Country of Origin: UAE / International"
                    value={form.additionalDetails}
                    onChange={handleChange}
                    rows="5"
                    className="saas-input w-full font-mono text-xs"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Tip: Enter specs as <span className="font-semibold text-slate-600">Key: Value</span> (e.g., <code className="bg-slate-100 px-1 rounded">Weight: 250g</code>) on separate lines for automatic clean tabular styling on the product page.
                  </p>
                </div>

                {/* Featured toggle */}
                <div className="col-span-2 flex flex-wrap gap-3 items-start">
                  <label className="cursor-pointer select-none">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={form.featured}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-medium text-sm transition-all ${form.featured
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
                      }`}>
                      <span className="text-base">{form.featured ? "⭐" : "☆"}</span>
                      Featured Product
                    </div>
                  </label>
                </div>

                <div className="col-span-2 md:col-span-full">
                  <label className="saas-label mb-2 block">Images</label>

                  {/* Drop zone */}
                  <label
                    htmlFor="product-images"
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
                      id="product-images"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFiles}
                      className="hidden"
                    />
                  </label>

                  {/* Image previews */}
                  {imagePreviews.length > 0 && (
                    <div className="mt-5 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                      {imagePreviews.map((src, idx) => (
                        <div
                          key={idx}
                          className="group relative rounded-xl overflow-hidden border-2 aspect-square bg-gray-100 shadow-sm hover:shadow-md transition-all"
                          style={{ borderColor: idx === 0 ? "#22c55e" : "#e5e7eb" }}
                        >
                          <img
                            src={src}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                              Main
                            </span>
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleMainImage(idx)}
                                className="w-full text-[10px] font-semibold bg-green-500 hover:bg-green-600 text-white rounded-lg py-1 transition"
                              >
                                Set Main
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteImage(idx)}
                              className="w-full text-[10px] font-semibold bg-red-500 hover:bg-red-600 text-white rounded-lg py-1 transition"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit & Cancel */}
                <div className="flex flex-col sm:flex-row col-span-2 md:col-span-full items-center justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-100 transition cursor-pointer"
                    onClick={clearEdit}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`${loading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"} px-6 py-2.5 rounded-xl bg-[#364f85] hover:bg-[#2b3f6c] text-white font-semibold transition shadow-md`}
                  >
                    {loading ? "Saving..." : (editId ? "Update Product" : "Create Product")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {viewModalOpen && singleProduct && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={() => setViewModalOpen(false)}
        >
          {/* Constrained modal card */}
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl flex flex-col overflow-hidden"
            style={{ maxHeight: "calc(100vh - 2rem)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Fixed Header ── */}
            <div className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b bg-gray-50">
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  {singleProduct.productName}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">{singleProduct.brand} · {singleProduct.model}</p>
              </div>
              <button
                onClick={() => setViewModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* ── Scrollable Body ── */}
            <div className="flex-1 overflow-y-auto">
              {/* Image Gallery (Hero + Thumbnails) */}
              {singleProduct.images?.length > 0 && (
                <div className="bg-white">
                  <div className="w-full h-64 overflow-hidden">
                    <img
                      src={selectedImage || singleProduct.images[0]}
                      alt={singleProduct.productName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  {singleProduct.images.length > 1 && (
                    <div className="flex gap-2 px-4 py-3 overflow-x-auto">
                      {singleProduct.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt=""
                          onClick={() => setSelectedImage(img)}
                          className={`h-14 w-20 flex-shrink-0 rounded-lg object-cover cursor-pointer border-2 transition ${(selectedImage || singleProduct.images[0]) === img
                            ? "border-white opacity-100"
                            : "border-transparent opacity-60 hover:opacity-90"
                            }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="p-6 space-y-6">
                {/* Status badges + price */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {singleProduct.featured && (
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                        ⭐ Featured
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 block">Pricing</span>
                    {singleProduct.price ? (
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-gray-900">
                          AED {Number(singleProduct.price).toFixed(2)}
                        </span>
                        <span className="text-xs text-blue-600 font-semibold">
                          +5% VAT (AED {(Number(singleProduct.price) * 0.05).toFixed(2)}) = Total: AED {(Number(singleProduct.price) * 1.05).toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-lg font-bold text-[#364f85]">Price on Request</span>
                    )}
                  </div>
                  <div>
                    {Number(singleProduct.quantity || 0) <= 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                        Out of Stock
                      </span>
                    ) : Number(singleProduct.quantity) <= 5 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-800 border border-red-300 animate-pulse shadow-2xs">
                        <FaExclamationTriangle className="text-red-600" />
                        Critical Low Stock ({singleProduct.quantity} units remaining)
                      </span>
                    ) : Number(singleProduct.quantity) <= 10 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Running Low ({singleProduct.quantity} units remaining)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        In Stock ({singleProduct.quantity} units available)
                      </span>
                    )}
                  </div>
                </div>

                {/* Spec grid */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Specifications</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { label: "Brand", value: singleProduct.brand || "-" },
                      { label: "Model", value: singleProduct.model || "-" },
                      { label: "Section", value: singleProduct.sectionId?.name || "-" },
                      { label: "Category", value: singleProduct.categoryId?.name || "-" },
                      { label: "Color", value: singleProduct.color || "-" },
                    ].filter(s => s.value).map((spec) => (
                      <div key={spec.label} className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">{spec.label}</p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">{spec.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Description */}
                {singleProduct.description && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Description</p>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                      {singleProduct.description}
                    </p>
                  </div>
                )}

                {/* Additional Details */}
                {singleProduct.additionalDetails && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Additional Details</p>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                      {singleProduct.additionalDetails}
                    </p>
                  </div>
                )}
              </div>

              {/* ── Fixed Footer ── */}
              <div className="flex-shrink-0 flex items-center justify-between border-t px-6 py-4 bg-gray-50">
                <p className="text-xs text-gray-400">
                  Added {singleProduct.createdAt ? new Date(singleProduct.createdAt).toLocaleDateString() : "—"}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setViewModalOpen(false); handleEdit(singleProduct); }}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition"
                  >
                    Edit Product
                  </button>
                  <button
                    onClick={() => setViewModalOpen(false)}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
