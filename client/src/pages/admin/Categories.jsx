import React from "react";
import AdminSidebar from "../../components/AdminSidebar";
import CategoryCreation from "../../components/CategoryCreation";

export default function Categories() {
  const token = localStorage.getItem("adminToken");
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-y-auto">
        <CategoryCreation token={token} />
      </div>
    </div>
  );
}
