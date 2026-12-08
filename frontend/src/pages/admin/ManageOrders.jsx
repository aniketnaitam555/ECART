import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  RefreshCw,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ShoppingBag,
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/admin`;

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("accessToken");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // FETCH ALL ORDERS
  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        setError("Please login again. Authentication token missing.");
        return;
      }

      const response = await axios.get(`${API}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("ORDERS DATA:", response.data);

      if (response.data.success) {
        setOrders(response.data.orders || []);
      } else {
        setError(response.data.message || "Unable to fetch orders");
      }
    } catch (error) {
      console.error(
        "FETCH ORDERS ERROR:",
        error.response?.data || error.message,
      );

      setError(error.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {fetchOrders();},[]);
  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const res = await axios.put(
        `${API}/orders/${orderId}/status`,
        { orderStatus: newStatus },
        { headers },
      );

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: res.data.order.orderStatus }
            : order,
        ),
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => ({
          ...prev,
          orderStatus: res.data.order.orderStatus,
        }));
      }
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
      fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  // SEARCH + FILTER
  const filteredOrders = orders.filter((order) => {
    const customerName = order.userId
      ? `${order.userId.firstName || ""} ${order.userId.lastName || ""}`
      : "Unknown";

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      order._id.toLowerCase().includes(search.toLowerCase()) ||
      (order.userId?.email || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || order.orderStatus === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    const styles = {
      Processing: "bg-yellow-100 text-yellow-800",
      Shipped: "bg-blue-100 text-blue-800",
      Delivered: "bg-green-100 text-green-800",
      Cancelled: "bg-red-100 text-red-800",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const getPaymentStyle = (status) => {
    const styles = {
      Paid: "bg-green-100 text-green-800",
      Pending: "bg-yellow-100 text-yellow-800",
      Failed: "bg-red-100 text-red-800",
      Refunded: "bg-purple-100 text-purple-800",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Processing",
      value: orders.filter((o) => o.orderStatus === "Processing").length,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Shipped",
      value: orders.filter((o) => o.orderStatus === "Shipped").length,
      icon: Truck,
      color: "bg-indigo-100 text-indigo-600",
    },
    {
      title: "Delivered",
      value: orders.filter((o) => o.orderStatus === "Delivered").length,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <main className="ml-64 min-h-screen p-5 md:p-8">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Manage Orders
          </h1>
          <p className="text-gray-500 mt-1">View and manage customer orders</p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-5 p-3 rounded-lg bg-red-100 text-red-700">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between"
            >
              <div>
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <h2 className="text-2xl font-bold mt-2">{stat.value}</h2>
              </div>

              <div className={`p-3 rounded-xl ${stat.color}`}>
                <Icon size={25} />
              </div>
            </div>
          );
        })}
      </div>

      {/* SEARCH AND FILTER */}
      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={19} />

            <input
              type="text"
              placeholder="Search by customer, email or order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="All">All Orders</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* ORDERS TABLE */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-5 border-b flex justify-between items-center">
          <h2 className="font-bold text-lg">
            Orders ({filteredOrders.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <Package size={45} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No orders found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-700">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="p-4">
                      <p className="font-semibold">
                        {order.userId
                          ? `${order.userId.firstName || ""} ${order.userId.lastName || ""}`
                          : "Unknown User"}
                      </p>
                      <p className="text-gray-400 text-xs">
                        {order.userId?.email || "No email"}
                      </p>
                    </td>

                    <td className="p-4 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="p-4 font-bold">
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getPaymentStyle(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={order.orderStatus}
                        disabled={
                          updatingId === order._id ||
                          ["Delivered", "Cancelled"].includes(order.orderStatus)
                        }
                        onChange={(e) =>
                          updateStatus(order._id, e.target.value)
                        }
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border-0 outline-none ${getStatusStyle(order.orderStatus)} disabled:opacity-70`}
                      >
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex justify-between items-center sticky top-0 bg-white">
              <div>
                <h2 className="text-xl font-bold">Order Details</h2>
                <p className="text-gray-500 text-sm">#{selectedOrder._id}</p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-red-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* CUSTOMER */}
              <div>
                <h3 className="font-bold mb-2">Customer Information</h3>

                <p>
                  Name:{" "}
                  {selectedOrder.userId
                    ? `${selectedOrder.userId.firstName || ""} ${selectedOrder.userId.lastName || ""}`
                    : "Unknown"}
                </p>

                <p>Email: {selectedOrder.userId?.email || "N/A"}</p>
                <p>Phone: {selectedOrder.userId?.phoneNo || "N/A"}</p>
              </div>

              {/* PRODUCTS */}
              <div>
                <h3 className="font-bold mb-3">Ordered Products</h3>

                <div className="space-y-3">
                  {selectedOrder.items?.map((item, index) => {
                    const product = item.product;

                    return (
                      <div
                        key={item._id || index}
                        className="flex items-center gap-3 border rounded-lg p-3">
                        {product?.productImg?.[0]?.url ? (
                          <img
                            src={product.productImg[0].url}
                            alt={product.productName}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package className="text-gray-400" />
                          </div>
                        )}

                        <div className="flex-1">
                          <p className="font-semibold">
                            {product?.productName || "Product unavailable"}
                          </p>
                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-bold">
                          ₹
                          {Number(item.price || 0) * Number(item.quantity || 0)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SHIPPING ADDRESS */}
              <div>
                <h3 className="font-bold mb-2">Shipping Address</h3>

                <p className="text-gray-600 text-sm">
                  {typeof selectedOrder.shippingAddress === "string"
                    ? selectedOrder.shippingAddress
                    : Object.values(selectedOrder.shippingAddress || {})
                        .filter(Boolean)
                        .join(", ") || "Address not available"}
                </p>
              </div>

              {/* PAYMENT */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Payment Status</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${getPaymentStyle(selectedOrder.paymentStatus)}`}
                  >
                    {selectedOrder.paymentStatus}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Order Status</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${getStatusStyle(selectedOrder.orderStatus)}`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </div>

                <div className="flex justify-between text-lg font-bold border-t pt-3">
                  <span>Total Amount</span>
                  <span>
                    ₹
                    {Number(selectedOrder.totalAmount || 0).toLocaleString(
                      "en-IN",
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 border-t">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
};

export default ManageOrders;
