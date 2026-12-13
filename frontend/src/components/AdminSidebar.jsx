import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";


import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  LogOut,
  Store,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
} from "lucide-react";

const AdminSidebar = () => {
  const navigate = useNavigate();

  // Sidebar open/close state
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Manage Products",
      path: "/admin/manage-products",
      icon: Package,
    },
    {
      name: "Add Product",
      path: "/admin/add-product",
      icon: PlusCircle,
    },
    {
      name: "Manage Orders",
      path: "/admin/manage-orders",
      icon: ClipboardList,
    },
    {
      name: "Manage Sales",
      path: "/admin/sales",
      icon: ChartNoAxesCombined,
    },
    {
      name: "Manage Users",
      path: "/admin/manage-users",
      icon: Users,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-50 h-screen bg-slate-950 text-white flex flex-col shadow-xl transition-all duration-300 ${
        isOpen ? "w-64" : "w-20"
      }`}
    >
      {/* LOGO + TOGGLE BUTTON */}
      <div className="px-4 py-6 border-b border-slate-800">
        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">
            <Store size={30} className="text-pink-500 shrink-0" />

            {isOpen && (
              <div>
                <h1 className="text-2xl font-bold">ECART</h1>
                <p className="text-xs text-slate-400">
                  Admin Panel
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
            title={isOpen ? "Close Sidebar" : "Open Sidebar"}
          >
            {isOpen ? <ChevronLeft size={20} /> : <Menu size={22} />}
          </button>

        </div>
      </div>

      {/* SIDEBAR MENU */}
      <div className="px-3 py-6 flex-1 overflow-y-auto">

        {isOpen && (
          <p className="text-xs uppercase tracking-widest text-slate-500 px-3 mb-4">
            Main Menu
          </p>
        )}

        <nav className="space-y-2">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end || false}
                title={!isOpen ? item.name : ""}
                className={({ isActive }) =>
                  `flex items-center ${
                    isOpen ? "gap-3 px-4" : "justify-center px-2"
                  } py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-pink-600 text-white shadow-lg"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={21} className="shrink-0" />

                {isOpen && (
                  <span className="text-sm font-medium whitespace-nowrap">
                    {item.name}
                  </span>
                )}
              </NavLink>
            );
          })}

        </nav>
      </div>

      {/* LOGOUT */}
      <div className="p-3 border-t border-slate-800">

        <button
          onClick={handleLogout}
          title={!isOpen ? "Logout" : ""}
          className={`w-full flex items-center ${
            isOpen ? "gap-3 px-4" : "justify-center"
          } py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition`}
        >
          <LogOut size={20} />

          {isOpen && (
            <span className="text-sm font-medium">
              Logout
            </span>
          )}
        </button>

        {isOpen && (
          <p className="text-xs text-slate-500 text-center mt-4">
            ECART Admin v1.0
          </p>
        )}

      </div>
    </aside>
  );
};

export default AdminSidebar;
