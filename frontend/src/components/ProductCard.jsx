import React, { useState } from "react";
import axios from "axios";
import { ShoppingCart, Package, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const ProductCard = ({ product, onAddToCart }) => {
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const handleProductClick = () => {
    navigate(`/products/${product._id}`);
  };

  const productImage = product?.productImg?.[0]?.url;

  const price = Number(product?.productPrice);

  const formattedPrice = Number.isFinite(price)
    ? `₹${price.toLocaleString("en-IN")}`
    : "Price unavailable";

  // ADD TO CART USING AXIOS
  const handleAddToCart = async () => {
    try {
      const productId = product?._id;

      if (!productId) {
        toast.error("Product ID not found");
        return;
      }

      const token = localStorage.getItem("accessToken");

      if (!token) {
        toast.error("Please login to add products to cart");
        return;
      }

      setLoading(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/cart/add`,
        {
          productId: productId,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        toast.success("Product added to cart successfully");
        window.dispatchEvent(new Event("cartUpdated"));
        // Optional callback to parent component
        onAddToCart?.(product);
      }
    } catch (error) {
      console.error("Add to cart error:", error);

      toast.error(
        error.response?.data?.message || "Failed to add product to cart",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      {/* Product Image */}
      <div className="relative h-44 sm:h-48 bg-gray-50 overflow-hidden">
        {productImage ? (
          <img
            onClick={handleProductClick}
            src={productImage}
            alt={product.productName}
            loading="lazy"
            className="w-full h-full object-contain p-3 cursor-pointer group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            onClick={handleProductClick}
            className="h-full flex items-center justify-center cursor-pointer"
          >
            <Package size={45} className="text-gray-300" />
          </div>
        )}

        {/* Category Badge */}
        <span className="absolute top-3 left-3 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-[10px] font-semibold">
          {product?.category || "General"}
        </span>
      </div>

      {/* Product Details */}
      <div className="p-3 sm:p-4">
        {/* Brand */}
        <p className="text-[10px] sm:text-xs uppercase tracking-wider text-green-600 font-bold mb-1.5">
          {product?.brand || "ECART"}
        </p>

        {/* Product Name */}
        <h3
          onClick={handleProductClick}
          className="text-sm sm:text-base font-semibold text-gray-900 truncate cursor-pointer hover:text-green-600 transition-colors"
        >
          {product?.productName || "Unnamed Product"}
        </h3>

        {/* Description */}
        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 min-h-[32px]">
          {product?.productDesc || "Explore this product at ECART."}
        </p>

        {/* Price */}
        <div className="flex justify-between items-center mt-4">
          <div>
            <p className="text-[10px] text-gray-400">Price</p>

            <h2 className="text-lg sm:text-xl font-bold text-gray-900">
              {formattedPrice}
            </h2>
          </div>
        </div>

        {/* Add To Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loading}
          className="w-full mt-3 flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-green-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <ShoppingCart size={16} />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
