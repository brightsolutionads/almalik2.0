import React from "react";
import AdminSidebar from "../../components/AdminSidebar";
import ReviewCreation from "../../components/ReviewCreation";

export default function Reviews() {
  const token = localStorage.getItem("adminToken");
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-y-auto">
        <ReviewCreation token={token} />
      </div>
    </div>
  );
}
