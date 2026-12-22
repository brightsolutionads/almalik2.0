import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { BsPerson, BsPhone, BsShieldLock } from "react-icons/bs";

export default function Profile() {
  const { user, setUser, token } = useAuth();

  const [tab, setTab] = useState("profile"); // profile | security

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Password Form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      return toast.error("Full name cannot be empty");
    }
    if (!profileForm.email.trim()) {
      return toast.error("Email cannot be empty");
    }

    setProfileLoading(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: profileForm.fullName,
          email: profileForm.email,
          phone: profileForm.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update profile");

      setUser((prev) => ({ ...prev, ...data }));
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Password Update
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      return toast.error("Enter your current password");
    }
    if (passwordForm.newPassword.length < 8) {
      return toast.error("New password must be at least 8 characters");
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error("New passwords do not match");
    }

    setPasswordLoading(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update password");

      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password changed successfully!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 py-10 px-4 sm:px-6">
      <div className="container mx-auto">
        {/* Page Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#364f85] text-white flex items-center justify-center font-black text-2xl shadow-lg shadow-[#364f85]/20">
              {user?.fullName?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {user?.fullName}
              </h1>
              <p className="text-sm font-medium text-slate-500">{user?.email}</p>
              <p className="text-xs font-bold text-[#364f85] mt-1 flex items-center gap-1">
                <BsPhone /> {user?.phone}
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-[#364f85] border border-blue-100">
            UAE Customer
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-2">
          <button
            onClick={() => setTab("profile")}
            className={`px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all ${
              tab === "profile"
                ? "bg-[#364f85] text-white shadow-md"
                : "bg-[#364f85]/10 text-[#364f85] hover:text-white hover:bg-[#364f85]/60"
            }`}
          >
            My Details
          </button>
          <button
            onClick={() => setTab("security")}
            className={`px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all ${
              tab === "security"
                ? "bg-[#364f85] text-white shadow-md"
                : "bg-[#364f85]/10 text-[#364f85] hover:text-white hover:bg-[#364f85]/60"
            }`}
          >
            Security
          </button>
        </div>

        {/* TAB 1: Profile Details */}
        {tab === "profile" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
              <BsPerson className="text-[#364f85]" />
              Personal Information
            </h2>

            <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ">
              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  UAE Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="0502233444 or 502233444"
                  value={profileForm.phone}
                  maxLength={14}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                />
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="py-3 px-6 rounded-xl bg-[#364f85] hover:bg-[#2b3e6b] text-white font-bold text-sm shadow-md transition disabled:opacity-50 col-span-full"
              >
                {profileLoading ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: Security */}
        {tab === "security" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <h2 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
              <BsShieldLock className="text-[#364f85]" />
              Change Password
            </h2>

            <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="*********"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  New Password (Min 8 characters)
                </label>
                <input
                  type="password"
                  placeholder="*********"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="*********"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#364f85] focus:ring-2 focus:ring-[#364f85]/10"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="py-3 px-6 rounded-xl bg-[#364f85] hover:bg-[#2b3e6b] text-white font-bold text-sm shadow-md transition disabled:opacity-50 col-span-full"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
