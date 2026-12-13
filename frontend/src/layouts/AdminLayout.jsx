import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* ADMIN SIDEBAR */}
      <AdminSidebar />

      {/* ADMIN PAGE CONTENT */}
      <main className="flex-1 min-w-0 p-4 md:p-6">
        <Outlet />
      </main>

    </div>
  );
};

export default AdminLayout;