import React from "react";
import AdminSidebar from "../../components/AdminSidebar";
import BlogCreation from "../../components/BlogCreation";

export default function Blogs() {
  const token = localStorage.getItem("adminToken");
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-y-auto">
        <BlogCreation token={token} />
      </div>
    </div>
  );
}
