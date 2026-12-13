import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  Package,
  ShoppingBag,
  MapPin,
  Calendar,
  Truck,
  RefreshCw,
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/order`;

const MyOrders = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Please login first");
        navigate("/login");
        return;
      }

      const response = await axios.get(`${API}/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      });

      if (response.data.success) {
        setOrders(response.data.orders || []);
      } else {
        toast.error(response.data.message || "Unable to fetch orders");
      }
    } catch (error) {
      console.error("MY ORDERS ERROR:", error);
      toast.error(error.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-700";

      case "Shipped":
        return "bg-blue-100 text-blue-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto h-10 w-10 animate-spin text-green-600" />
          <p className="mt-3 text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate("/products")}
              className="flex items-center gap-2 mb-6 px-4 py-2 
                    bg-gray-200 hover:bg-gray-300 text-gray-800 
                    rounded-lg font-medium transition"
            >
              <ArrowLeft size={20} />
              Back
            </button>
            <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>

            <p className="mt-2 text-gray-500">
              Track and manage your purchases.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* Empty Orders */}
        {orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <ShoppingBag size={65} className="mx-auto text-gray-300" />

            <h2 className="mt-5 text-2xl font-bold text-gray-800">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You haven't placed any orders yet.
            </p>

            <button
              onClick={() => navigate("/products")}
              className="mt-6 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border bg-white shadow-sm"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-gray-50 p-5">
                  <div>
                    <p className="text-sm text-gray-500">Order ID</p>

                    <p className="font-semibold text-gray-800">#{order._id}</p>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar size={15} />
                      Order Date
                    </p>

                    <p className="font-medium text-gray-800">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(order.orderStatus)}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Product Items */}
                <div className="space-y-4 p-5">
                  {order.items?.map((item, index) => {
                    const product = item.product;

                    return (
                      <div
                        key={product?._id || index}
                        className="flex flex-wrap items-center gap-4 border-b pb-4 last:border-0"
                      >
                        <img
                          src={
                            product?.productImg ||
                            product?.images?.[0]?.url ||
                            "/default.png"
                          }
                          alt={product?.productName || "Product"}
                          className="h-20 w-20 rounded-xl border bg-gray-50 object-contain"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-800">
                            {product?.productName || "Product unavailable"}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 font-medium text-green-700">
                            ₹{Number(item.price).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="font-semibold text-gray-800">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery Address */}
                <div className="border-t bg-gray-50 p-5">
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                    <MapPin size={18} className="text-green-600" />
                    Delivery Address
                  </h3>

                  <p className="font-medium text-gray-700">
                    {order.shippingAddress?.fullName}
                  </p>

                  <p className="text-sm text-gray-600">
                    {order.shippingAddress?.address},{" "}
                    {order.shippingAddress?.city},{" "}
                    {order.shippingAddress?.state}
                    {" - "}
                    {order.shippingAddress?.pincode}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    Phone: {order.shippingAddress?.phone}
                  </p>
                </div>

                {/* Order Footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t p-5">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Payment Method:{" "}
                      <span className="font-semibold text-gray-800">
                        {order.paymentMethod === "RAZORPAY"
                          ? "Online Payment (Razorpay)"
                          : "Cash on Delivery"}
                      </span>
                    </p>

                    <p className="text-sm text-gray-600">
                      Payment Status:{" "}
                      <span
                        className={`font-bold ${
                          order.paymentStatus === "PAID"
                            ? "text-green-600"
                            : "text-orange-500"
                        }`}
                      >
                        {order.paymentStatus || "PENDING"}
                      </span>
                    </p>

                    {order.razorpayPaymentId && (
                      <p className="text-xs text-gray-500">
                        Payment ID: {order.razorpayPaymentId}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total Amount</p>

                    <p className="text-2xl font-bold text-green-700">
                      ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
