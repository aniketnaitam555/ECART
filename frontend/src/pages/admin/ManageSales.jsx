import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  IndianRupee,
  ShoppingBag,
  Clock,
  TrendingUp,
  RefreshCw,
  Download,
  Search,
  CalendarDays,
  CreditCard,
  XCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API = `${import.meta.env.VITE_API_URL}/admin`;

const ManageSales = () => {
  const [sales, setSales] = useState({
    summary: {},
    recentSales: [],
    monthlySales: [],
  });
  const [salesData, setSalesData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  };

  // FETCH DASHBOARD
  const fetchSales = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setError("Please login again. Token missing.");
        return;
      }

      const response = await axios.get(`${API}/sales/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("SALES DASHBOARD:", response.data);

      if (response.data.success) {
        // Supports dashboard response format
        setSales(
          response.data.dashboard || {
            summary: {},
            recentSales: [],
            monthlySales: [],
          },
        );
      }
    } catch (error) {
      console.error(
        "SALES DASHBOARD ERROR:",
        JSON.stringify(error.response?.data || error.message, null, 2),
      );

      setError(
        error.response?.data?.message || "Failed to load sales dashboard",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchSales();
  }, []);

  // CUSTOM DATE REPORT
  const fetchReport = async () => {
    if (!startDate || !endDate) {
      setError("Please select both start date and end date");
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot be after end date");
      return;
    }

    try {
      setReportLoading(true);
      setError("");

      const res = await axios.get(`${API}/sales/report`, {
        headers,
        params: {
          startDate,
          endDate,
        },
      });

      setReport(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to generate sales report",
      );
    } finally {
      setReportLoading(false);
    }
  };

  // EXPORT CSV
  const exportCSV = () => {
    const rows = report?.orders || sales?.recentSales || [];

    if (!rows.length) {
      setError("No sales records available to export");
      return;
    }

    const csvData = [
      [
        "Order ID",
        "Customer",
        "Email",
        "Date",
        "Amount",
        "Payment Status",
        "Order Status",
      ],
      ...rows.map((order) => [
        order._id,
        order.userId
          ? `${order.userId.firstName || ""} ${order.userId.lastName || ""}`.trim()
          : "Unknown",
        order.userId?.email || "",
        new Date(order.createdAt).toLocaleDateString("en-IN"),
        order.totalAmount || 0,
        order.paymentStatus || "",
        order.orderStatus || "",
      ]),
    ];

    const csv = csvData
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ECART_Sales_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const summary = sales?.summary || {};

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const cards = [
    {
      title: "Total Revenue",
      value: formatMoney(summary.totalRevenue),
      icon: IndianRupee,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders || 0,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Payments",
      value: summary.pendingPayments || 0,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Average Order Value",
      value: formatMoney(summary.averageOrderValue),
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const recentSales = sales?.recentSales || [];

  const filteredSales = recentSales.filter((order) => {
    const name = `${order.userId?.firstName || ""} ${
      order.userId?.lastName || ""
    }`.toLowerCase();

    return (
      name.includes(search.toLowerCase()) ||
      order._id.toLowerCase().includes(search.toLowerCase()) ||
      (order.userId?.email || "").toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 animate-pulse">
          Loading sales dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <main className="ml-64 min-h-screen p-5 md:p-8">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Manage Sales</h1>
          <p className="text-gray-500 mt-1">
            Monitor your ECART store performance
          </p>
        </div>

        <button
          onClick={fetchSales}
          className="flex gap-2 items-center bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 p-3 bg-red-100 text-red-700 rounded-lg flex justify-between">
          {error}
          <button onClick={() => setError("")}>
            <XCircle size={18} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
          
            <div
              key={card.title}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-center">
                
                <div>
                  <p className="text-gray-500 text-sm">{card.title}</p>
                  <h2 className="text-2xl font-bold mt-3 text-gray-800">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* PAYMENT OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        <div className="bg-white rounded-xl p-5 border shadow-sm">
          <div className="flex gap-3 items-center">
            <div className="bg-green-100 text-green-600 p-3 rounded-lg">
              <CreditCard size={22} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Successfully Paid Orders</p>
              <h2 className="text-2xl font-bold">{summary.paidOrders || 0}</h2>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border shadow-sm">
          <div className="flex gap-3 items-center">
            <div className="bg-red-100 text-red-600 p-3 rounded-lg">
              <XCircle size={22} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">Failed Payments</p>
              <h2 className="text-2xl font-bold">
                {summary.failedPayments || 0}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* MONTHLY SALES CHART */}
      <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm border mb-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">Monthly Revenue</h2>
          <p className="text-gray-500 text-sm">
            Paid sales revenue for {new Date().getFullYear()}
          </p>
        </div>

        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sales?.monthlySales || []}
              margin={{ top: 10, right: 15, left: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="month" tick={{ fontSize: 11 }} />

              <YAxis
                tickFormatter={(value) => `₹${value.toLocaleString("en-IN")}`}
                tick={{ fontSize: 11 }}
              />

              <Tooltip formatter={(value) => [formatMoney(value), "Revenue"]} />

              <Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* DATE-WISE REPORT */}
      <div className="bg-white rounded-xl p-5 shadow-sm border mb-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Generate Sales Report</h2>
          <p className="text-gray-500 text-sm">
            Select a date range to calculate paid revenue
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full">
            <label className="text-sm font-medium block mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => {
                setStartDate(e.target.value);
                setReport(null);
              }}
              className="w-full border p-3 rounded-lg"
            />
          </div>

          <div className="w-full">
            <label className="text-sm font-medium block mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setReport(null);
              }}
              className="w-full border p-3 rounded-lg"
            />
          </div>

          <button
            onClick={fetchReport}
            disabled={reportLoading}
            className="w-full md:w-auto whitespace-nowrap bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            <CalendarDays size={17} className="inline mr-2" />
            {reportLoading ? "Generating..." : "Generate"}
          </button>
        </div>

        {report && (
          <div className="mt-6 border-t pt-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Report Revenue</p>
                <h3 className="text-2xl font-bold text-green-700">
                  {formatMoney(report.report.revenue)}
                </h3>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Paid Orders</p>
                <h3 className="text-2xl font-bold text-blue-700">
                  {report.report.totalOrders}
                </h3>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RECENT SALES */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold">Recent Sales</h2>
            <p className="text-gray-500 text-sm">Latest 10 orders</p>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>

        <div className="p-5">
          <div className="relative mb-5">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or order ID..."
              className="w-full md:w-96 border rounded-lg pl-10 pr-4 py-2.5"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredSales.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="p-4 font-semibold">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="p-4">
                      <p className="font-medium">
                        {order.userId
                          ? `${order.userId.firstName || ""} ${order.userId.lastName || ""}`
                          : "Unknown"}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {order.userId?.email || "N/A"}
                      </p>
                    </td>

                    <td className="p-4 text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="p-4 font-bold">
                      {formatMoney(order.totalAmount)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          order.paymentStatus === "Paid"
                            ? "bg-green-100 text-green-700"
                            : order.paymentStatus === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">{order.orderStatus}</td>
                  </tr>
                ))}

                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      No sales records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </main>
    </div>
  );
};

export default ManageSales;
