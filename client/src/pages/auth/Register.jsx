import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { BsEye, BsEyeSlash } from "react-icons/bs";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Normalize phone helper for UI validation
  const validatePhone = (input) => {
    if (!input.trim()) return "UAE Mobile Number is mandatory";
    // Strips spaces and dashes
    let cleaned = input.trim().replace(/[\s\-\(\)]/g, "");
    if (cleaned.startsWith("+971")) cleaned = cleaned.substring(4);
    else if (cleaned.startsWith("00971")) cleaned = cleaned.substring(5);
    else if (cleaned.startsWith("971")) cleaned = cleaned.substring(3);

    if (cleaned.startsWith("0")) cleaned = cleaned.substring(1);

    const regex = /^5[0-9]{8}$/;
    if (!regex.test(cleaned)) {
      return "Enter 9 digits starting with 5 (e.g. 0502233444 or 502233444)";
    }
    return null;
  };

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) {
      errs.fullName = "Full name is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      errs.email = "Email is required";
    } else if (!emailRegex.test(form.email)) {
      errs.email = "Please enter a valid email address";
    }

    const phoneError = validatePhone(form.phone);
    if (phoneError) {
      errs.phone = phoneError;
    }

    if (!form.password) {
      errs.password = "Password is required";
    } else if (form.password.length < 8) {
      errs.password = "Password must be at least 8 characters";
    }

    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Registration failed");
      }

      login(data.token, data.user);
      toast.success("Account created successfully!");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 text-[#364f85] font-black text-xl mb-4">
            AM
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Create an Account
          </h1>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Join Al Malik to shop office supplies, track orders, and checkout faster
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="e.g. Ahmed Al Mansoori"
              value={form.fullName}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition focus:outline-none ${errors.fullName
                  ? "border-red-500 bg-red-50/30 text-red-900 focus:border-red-500"
                  : "border-slate-200 bg-slate-50/50 text-slate-800 focus:bg-white focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                }`}
            />
            {errors.fullName && (
              <p className="text-xs font-semibold text-red-500 mt-1">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition focus:outline-none ${errors.email
                  ? "border-red-500 bg-red-50/30 text-red-900 focus:border-red-500"
                  : "border-slate-200 bg-slate-50/50 text-slate-800 focus:bg-white focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                }`}
            />
            {errors.email && (
              <p className="text-xs font-semibold text-red-500 mt-1">{errors.email}</p>
            )}
          </div>

          {/* UAE Mobile Number - MANDATORY with Auto Country Code */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              UAE Mobile Number *
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 select-none bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                🇦🇪 +971
              </span>
              <input
                type="tel"
                name="phone"
                placeholder="0502233444 or 502233444"
                value={form.phone}
                maxLength={10}
                onChange={handleChange}
                className={`w-full pl-24 pr-4 py-3 rounded-xl border text-sm font-medium transition focus:outline-none ${errors.phone
                    ? "border-red-500 bg-red-50/30 text-red-900 focus:border-red-500"
                    : "border-slate-200 bg-slate-50/50 text-slate-800 focus:bg-white focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  }`}
              />
            </div>
            {errors.phone ? (
              <p className="text-xs font-semibold text-red-500 mt-1">{errors.phone}</p>
            ) : (
              <p className="text-[11px] text-slate-400 mt-1 font-medium">
                Country code +971 added automatically. This number will be used for delivery orders.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Min 8 chars"
                  value={form.password}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition focus:outline-none pr-10 ${errors.password
                      ? "border-red-500 bg-red-50/30 text-red-900 focus:border-red-500"
                      : "border-slate-200 bg-slate-50/50 text-slate-800 focus:bg-white focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <BsEyeSlash size={16} /> : <BsEye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-semibold text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Confirm Password *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm font-medium transition focus:outline-none ${errors.confirmPassword
                    ? "border-red-500 bg-red-50/30 text-red-900 focus:border-red-500"
                    : "border-slate-200 bg-slate-50/50 text-slate-800 focus:bg-white focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  }`}
              />
              {errors.confirmPassword && (
                <p className="text-xs font-semibold text-red-500 mt-1">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 rounded-xl bg-[#364f85] hover:bg-[#2b3e6b] active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-[#364f85]/20 hover:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center text-sm font-medium text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#364f85] font-bold hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
