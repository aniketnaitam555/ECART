import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ShoppingBag, RefreshCw, Loader2 } from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/order`;

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("accessToken");

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Please login again. Access token missing.");
        return;
      }

      const res = await axios.get(`${API}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Orders API Response:", res.data);

      if (res.data.success) {
        setOrders(res.data.orders || []);
      } else {
        toast.error(res.data.message || "Unable to fetch orders");
      }
    } catch (error) {
      console.error("Orders API Error:", {
        message: error.message,
        status: error.response?.status,
        response: error.response?.data,
        url: error.config?.url,
      });

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to fetch orders",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      const res = await axios.put(
        `${API}/admin/update/${orderId}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (res.data.success) {
        toast.success("Order status updated");

        setOrders((prev) =>
          prev.map((order) =>
            order._id === orderId ? { ...order, status } : order,
          ),
        );
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Status update failed");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-pink-600" size={35} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-5 sm:p-8">
      <div className="flex justify-between items-center mb-7">
        <div>
          <h1 className="text-2xl font-bold">Manage Orders</h1>
          <p className="text-gray-500 text-sm mt-1">
            Total Orders: {orders.length}
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="border rounded-lg px-3 py-2 flex gap-2 items-center hover:bg-gray-100"
        >
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Order ID</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Update Status</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-t">
                <td className="p-4 font-medium">#{order._id.slice(-8)}</td>

                <td className="p-4">
                  {order.userId?.firstName || order.userId?.email || "Customer"}
                </td>

                <td className="p-4 font-semibold">
                  ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                </td>

                {/* Payment Details */}
                <td className="p-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-gray-700">
                      {order.paymentMethod === "RAZORPAY"
                        ? "Razorpay"
                        : order.paymentMethod === "COD"
                          ? "Cash on Delivery"
                          : order.paymentMethod || "-"}
                    </p>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        order.paymentStatus === "PAID"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {order.paymentStatus || "PENDING"}
                    </span>
                  </div>
                </td>

                <td className="p-4">
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-IN")
                    : "-"}
                </td>

                <td className="p-4">
                  <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
                    {order.status || "Pending"}
                  </span>
                </td>

                <td className="p-4">
                  <select
                    value={order.status || "Pending"}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className="border rounded-lg p-2 outline-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="p-10 text-center text-gray-500">
            <ShoppingBag size={35} className="mx-auto mb-2" />
            No orders found
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
