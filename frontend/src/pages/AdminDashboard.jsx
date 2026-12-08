import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  Clock,
  AlertCircle,
  Eye,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const API = `${import.meta.env.VITE_API_URL}/admin`;

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState({
    summary: {
      totalProducts: 0,
      totalOrders: 0,
      totalUsers: 0,
      totalRevenue: 0,
      pendingOrders: 0,
    },
    monthlySales: [],
    recentOrders: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setError("Please login as admin to view dashboard.");
        return;
      }

      const response = await axios.get(`${API}/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setDashboard({
          summary: response.data.dashboard?.summary || {},
          monthlySales: response.data.dashboard?.monthlySales || [],
          recentOrders: response.data.dashboard?.recentOrders || [],
        });
      } else {
        setError(response.data.message || "Unable to load dashboard");
      }
    } catch (err) {
      console.error("Admin Dashboard Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to fetch dashboard data. Check your backend API.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const summary = dashboard.summary;

  const stats = [
    {
      title: "Total Products",
      value: summary.totalProducts ?? 0,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-100",
      path: "/admin/manage-products",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "text-green-600",
      bg: "bg-green-100",
      path: "/admin/manage-orders",
    },
    {
      title: "Total Users",
      value: summary.totalUsers ?? 0,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-100",
      path: "/admin/manage-users",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(summary.totalRevenue || 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      color: "text-pink-600",
      bg: "bg-pink-100",
      path: "/admin/sales",
    },
  ];

  const managementCards = [
    {
      title: "Manage Products",
      description: "Add, update, delete and manage your products.",
      icon: Package,
      path: "/admin/manage-products",
      color: "bg-blue-600",
    },
    {
      title: "Manage Orders",
      description: "View orders and update their delivery status.",
      icon: ShoppingCart,
      path: "/admin/manage-orders",
      color: "bg-green-600",
    },
    {
      title: "Manage Users",
      description: "View and manage registered customers.",
      icon: Users,
      path: "/admin/manage-users",
      color: "bg-purple-600",
    },
    {
      title: "Manage Sales",
      description: "View revenue, sales reports and transactions.",
      icon: IndianRupee,
      path: "/admin/sales",
      color: "bg-pink-600",
    },
  ];

  const getCustomerName = (order) => {
    const customer = order.userId;

    if (!customer) {
      return order.shippingAddress?.fullName || "Customer";
    }

    return (
      `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
      order.shippingAddress?.fullName ||
      "Customer"
    );
  };

  return (
    <div className="min-h-screen bg-slate-35">
      <AdminSidebar />

      <main className="ml-64 min-h-screen p-5 md:p-8">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-pink-100 p-3 rounded-xl">
              <LayoutDashboard size={28} className="text-pink-600" />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                Admin Dashboard
              </h1>
              <p className="text-sm text-slate-500">
                Welcome to ECART Administration
              </p>
            </div>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center gap-2 bg-pink-600 text-white px-5 py-3 rounded-lg hover:bg-pink-700 disabled:opacity-50 transition"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-start gap-3">
            <AlertCircle size={21} className="mt-0.5" />
            <div>
              <p className="font-semibold">Dashboard Error</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={() => navigate(item.path)}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{item.title}</p>

                    <h2 className="text-2xl font-bold mt-3 text-slate-900">
                      {loading ? "..." : item.value}
                    </h2>
                  </div>

                  <div className={`${item.bg} ${item.color} p-4 rounded-xl`}>
                    <Icon size={27} />
                  </div>
                </div>

                <p className="text-xs text-slate-400 mt-5">
                  Click to view details →
                </p>
              </button>
            );
          })}
        </div>

        {/* Quick Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500">Pending Orders</p>
                <h2 className="text-3xl font-bold mt-2">
                  {loading ? "..." : (summary.pendingOrders ?? 0)}
                </h2>
              </div>
              <div className="bg-orange-100 text-orange-600 p-4 rounded-xl">
                <Clock size={27} />
              </div>
            </div>
            <button
              onClick={() => navigate("/admin/manage-orders")}
              className="text-sm text-pink-600 font-semibold mt-5 hover:underline"
            >
              View pending orders →
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500">Sales Performance</p>
                <h2 className="text-xl font-bold mt-2">ECART Sales Overview</h2>
              </div>
              <div className="bg-green-100 text-green-600 p-4 rounded-xl">
                <TrendingUp size={27} />
              </div>
            </div>
            <button
              onClick={() => navigate("/admin/sales")}
              className="text-sm text-pink-600 font-semibold mt-5 hover:underline"
            >
              View sales report →
            </button>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-2xl border shadow-sm p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="text-pink-600" size={23} />
            <div>
              <h2 className="text-xl font-bold">Monthly Sales</h2>
              <p className="text-sm text-slate-500">Revenue from paid orders</p>
            </div>
          </div>

          <div className="h-72">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                Loading sales chart...
              </div>
            ) : dashboard.monthlySales.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                No sales data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#db2777" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Management Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-5">
            Manage ECART
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {managementCards.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.title}
                  onClick={() => navigate(item.path)}
                  className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-lg hover:-translate-y-1 transition text-left"
                >
                  <div
                    className={`${item.color} text-white p-3 rounded-xl w-fit`}
                  >
                    <Icon size={25} />
                  </div>

                  <h3 className="font-bold text-lg mt-5 mb-2">{item.title}</h3>

                  <p className="text-sm text-slate-500">{item.description}</p>

                  <p className="text-pink-600 text-sm font-semibold mt-5">
                    Manage now →
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="flex justify-between items-center p-6">
            <div>
              <h2 className="text-xl font-bold">Recent Orders</h2>
              <p className="text-sm text-slate-500">Latest customer orders</p>
            </div>

            <button
              onClick={() => navigate("/admin/manage-orders")}
              className="text-pink-600 text-sm font-semibold flex items-center gap-2"
            >
              <Eye size={17} />
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center p-8 text-slate-400">
                      {loading ? "Loading orders..." : "No recent orders found"}
                    </td>
                  </tr>
                ) : (
                  dashboard.recentOrders.map((order) => (
                    <tr key={order._id} className="border-t hover:bg-slate-50">
                      <td className="p-4 font-medium">
                        {getCustomerName(order)}
                      </td>

                      <td className="p-4 font-semibold">
                        ₹
                        {Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="p-4">
                        {order.paymentStatus || "Pending"}
                      </td>

                      <td className="p-4">
                        {order.orderStatus || "Processing"}
                      </td>

                      <td className="p-4 text-slate-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                            )
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-8">
          © {new Date().getFullYear()} ECART Admin Panel. All Rights Reserved.
        </p>
      </main>
    </div>
  );
};

export default AdminDashboard;
