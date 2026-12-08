import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Package,
  Loader2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const API = `${import.meta.env.VITE_API_URL}/cart`;

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const navigate = useNavigate();

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // FETCH CART
  const fetchCart = async () => {
    try {
      const response = await axios.get(API, getHeaders());

      if (response.data.success) {
        setCart(response.data.cart?.items || []);

        // Sync Navbar cart count
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (error) {
      console.error("Fetch cart error:", error);
      toast.error(error.response?.data?.message || "Failed to fetch cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // UPDATE QUANTITY
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      console.log("Product ID:", productId);
      console.log("New Quantity:", quantity);

      const res = await axios.put(
        `${API}/update`,
        { productId, quantity },
        getHeaders(),
      );

      console.log("Backend Response:", res.data);
      console.log("Updated Cart Items:", res.data.cart?.items);

      if (res.data.success) {
        setCart(res.data.cart?.items || []);

        window.dispatchEvent(new Event("cartUpdated"));

        toast.success("Quantity updated");
      }
    } catch (error) {
      console.error("Update Error:", error);
      console.error("Backend Error:", error.response?.data);

      toast.error(error.response?.data?.message || "Failed to update quantity");
    }
  };

  // REMOVE PRODUCT
  const removeProduct = async (productId) => {
    if (removingId === productId) return;

    setRemovingId(productId);

    try {
      const response = await axios.delete(
        `${API}/remove/${productId}`,
        getHeaders(),
      );

      if (response.data.success) {
        setCart(response.data.cart?.items || []);

        window.dispatchEvent(new Event("cartUpdated"));

        toast.success("Product removed from cart");
      }
    } catch (error) {
      console.error("Remove product error:", error);

      toast.error(error.response?.data?.message || "Failed to remove product");
    } finally {
      setRemovingId(null);
    }
  };

  // CLEAR CART
  const clearCart = async () => {
    if (clearing) return;

    setClearing(true);

    try {
      const response = await axios.delete(`${API}/clear`, getHeaders());

      if (response.data.success) {
        setCart([]);

        window.dispatchEvent(new Event("cartUpdated"));

        toast.success("Cart cleared successfully");
      }
    } catch (error) {
      console.error("Clear cart error:", error);

      toast.error(error.response?.data?.message || "Failed to clear cart");
    } finally {
      setClearing(false);
    }
  };

  // TOTAL PRICE
  const totalAmount = cart.reduce((total, item) => {
    const product = item.productId;

    if (!product) return total;

    return (
      total + Number(product.productPrice || 0) * Number(item.quantity || 0)
    );
  }, 0);

  // TOTAL QUANTITY
  const totalQuantity = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  // FORMAT PRICE
  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-green-600" size={40} />
      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-2xl shadow-sm border text-center max-w-md w-full">
          <ShoppingCart size={60} className="mx-auto text-gray-300" />

          <h1 className="text-2xl font-bold text-gray-900 mt-5">
            Your Cart is Empty
          </h1>

          <p className="text-gray-500 mt-3">
            Add your favourite products to your ECART shopping cart.
          </p>

          <a
            href="/products"
            className="inline-block mt-6 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
          >
            Explore Products
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Shopping Cart
            </h1>

            <p className="text-gray-500 mt-2">
              {totalQuantity} {totalQuantity === 1 ? "item" : "items"} in your
              cart
            </p>
          </div>

          <button
            onClick={clearCart}
            disabled={clearing}
            className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
          >
            {clearing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}

            {clearing ? "Clearing..." : "Clear Cart"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CART ITEMS */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => {
              const product = item.productId;

              // Skip missing product
              if (!product) return null;

              const productId = product._id;

              const productImage =
                product.productImg?.[0]?.url ||
                (typeof product.productImg?.[0] === "string"
                  ? product.productImg[0]
                  : null);

              const isUpdating = updatingId === productId;
              const isRemoving = removingId === productId;

              return (
                <div
                  key={productId}
                  className="bg-white border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-4"
                >
                  {/* IMAGE */}
                  <div className="w-full sm:w-32 h-32 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={product.productName}
                        className="w-full h-full object-contain p-3"
                      />
                    ) : (
                      <Package size={45} className="text-gray-300" />
                    )}
                  </div>

                  {/* DETAILS */}
                  <div className="flex-1">
                    <p className="text-xs uppercase font-bold text-green-600">
                      {product.brand || "ECART"}
                    </p>

                    <h2 className="text-lg font-semibold text-gray-900 mt-1">
                      {product.productName}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {product.category || "General"}
                    </p>

                    <p className="text-lg font-bold text-gray-900 mt-3">
                      {formatPrice(product.productPrice)}
                    </p>

                    {/* QUANTITY */}
                    <div className="flex items-center gap-3 mt-4">
                      <button
                        onClick={() =>
                          updateQuantity(productId, item.quantity - 1)
                        }
                        disabled={
                          item.quantity <= 1 || isUpdating || isRemoving
                        }
                        className="w-8 h-8 flex items-center justify-center border rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="font-semibold min-w-6 text-center">
                        {isUpdating ? (
                          <Loader2 size={16} className="animate-spin mx-auto" />
                        ) : (
                          item.quantity
                        )}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(productId, item.quantity + 1)
                        }
                        disabled={isUpdating || isRemoving}
                        className="w-8 h-8 flex items-center justify-center border rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* PRICE AND REMOVE */}
                  <div className="flex sm:flex-col justify-between items-end">
                    <p className="font-bold text-green-700">
                      {formatPrice(
                        Number(product.productPrice || 0) *
                          Number(item.quantity || 0),
                      )}
                    </p>

                    <button
                      onClick={() => removeProduct(productId)}
                      disabled={isRemoving || isUpdating}
                      className="text-red-500 hover:text-red-700 flex items-center gap-1 mt-4 disabled:opacity-50"
                    >
                      {isRemoving ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}

                      <span className="text-sm">
                        {isRemoving ? "Removing..." : "Remove"}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ORDER SUMMARY */}
          <div className="bg-white border rounded-xl p-6 shadow-sm h-fit">
            <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>

            <div className="flex justify-between mt-6 text-gray-600">
              <span>Items</span>
              <span>{totalQuantity}</span>
            </div>

            <div className="flex justify-between mt-3 text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>

            <div className="flex justify-between mt-3 text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>

            <div className="border-t mt-5 pt-5 flex justify-between">
              <span className="font-bold text-gray-900">Total</span>

              <span className="text-xl font-bold text-green-700">
                {formatPrice(totalAmount)}
              </span>
            </div>

            {/* CHECKOUT */}
            <button
              onClick={() => navigate("/checkout")}
              disabled={cart.length === 0}
              className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Proceed to Checkout
            </button>

            {/* CONTINUE SHOPPING */}
            <Link
              to="/products"
              className="block text-center text-green-600 mt-4 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
