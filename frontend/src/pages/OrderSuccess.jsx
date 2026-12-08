
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle, Package } from "lucide-react";

const OrderSuccess = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <h2 className="text-xl font-semibold">Order details unavailable</h2>
        <Link to="/products" className="mt-4 text-green-600">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">

        <CheckCircle
          size={65}
          className="mx-auto mb-4 text-green-600"
        />

        <h1 className="text-3xl font-bold text-gray-800">
          Order Placed!
        </h1>

        <p className="mt-2 text-gray-500">
          Thank you for shopping with ECART.
        </p>

        <div className="my-7 rounded-xl bg-gray-50 p-5 text-left">
          <div className="mb-4 flex items-center gap-2 font-semibold">
            <Package className="text-green-600" />
            Order Summary
          </div>

          <p className="mb-2 text-sm text-gray-500">
            Order ID
          </p>
          <p className="mb-4 break-all font-semibold">
            {order._id}
          </p>

          <div className="flex justify-between border-t py-3">
            <span>Total Amount</span>
            <strong>₹{order.totalAmount}</strong>
          </div>

          <div className="flex justify-between py-2">
            <span>Payment</span>
            <strong>Cash on Delivery</strong>
          </div>

          <div className="flex justify-between py-2">
            <span>Order Status</span>
            <strong className="text-green-600">
              {order.orderStatus}
            </strong>
          </div>
        </div>

        <Link
          to="/my-orders"
          className="mb-3 block w-full rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
        >
          View My Orders
        </Link>

        <Link
          to="/products"
          className="block w-full rounded-lg border py-3 font-semibold text-gray-700 hover:bg-gray-50"
        >
          Continue Shopping
        </Link>

      </div>
    </div>
  );
};

export default OrderSuccess;
