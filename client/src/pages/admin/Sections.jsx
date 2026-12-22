import React from "react";
import AdminSidebar from "../../components/AdminSidebar";
import SectionCreation from "../../components/SectionCreation";

export default function Sections() {
  const token = localStorage.getItem("adminToken");
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-y-auto">
        <SectionCreation token={token} />
      </div>
    </div>
  );
}
