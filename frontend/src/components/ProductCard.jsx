
import React, { useState } from "react";
import axios from "axios";

import {
  ShoppingCart,
  Package,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const ProductCard = ({ product, onAddToCart }) => {
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // PRODUCT DETAILS
  const productImage = product?.productImg?.[0]?.url;

  const price = Number(product?.productPrice);

  const formattedPrice = Number.isFinite(price)
    ? `₹${price.toLocaleString("en-IN")}`
    : "Price unavailable";

  // PRODUCT NAVIGATION
  const handleProductClick = () => {
    if (product?._id) {
      navigate(`/products/${product._id}`);
    }
  };

  // ADD TO CART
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
          productId,
          quantity: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Product added to cart successfully");

        window.dispatchEvent(new Event("cartUpdated"));

        onAddToCart?.(product);
      }
    } catch (error) {
      console.error("Add to cart error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to add product to cart"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <article
      className="
        group
        flex flex-col
        w-full min-w-0 h-full
        bg-white
        rounded-xl sm:rounded-2xl
        border border-gray-200
        overflow-hidden
        shadow-sm
        hover:shadow-lg
        hover:border-green-200
        transition-all duration-300
      "
    >

      {/* ================= PRODUCT IMAGE ================= */}

      <div
        className="
          relative
          w-full
          h-32
          sm:h-40
          md:h-44
          lg:h-40
          xl:h-48
          2xl:h-52
          bg-gray-50
          overflow-hidden
          shrink-0
        "
      >

        {productImage ? (
          <img
            onClick={handleProductClick}
            src={productImage}
            alt={product?.productName || "ECART Product"}
            loading="lazy"
            className="
              w-full h-full
              object-contain
              p-2
              sm:p-3
              cursor-pointer
              group-hover:scale-105
              transition-transform duration-300
            "
          />
        ) : (
          <div
            onClick={handleProductClick}
            className="
              w-full h-full
              flex items-center justify-center
              cursor-pointer
            "
          >
            <Package
              size={36}
              className="text-gray-300 sm:w-12 sm:h-12"
            />
          </div>
        )}

        {/* CATEGORY BADGE */}

        <span
          className="
            absolute top-2 left-2
            sm:top-3 sm:left-3
            max-w-[75%]
            truncate
            bg-green-100
            text-green-700
            px-2 py-1
            rounded-full
            text-[9px]
            sm:text-[10px]
            font-semibold
          "
        >
          {product?.category || "General"}
        </span>

      </div>

      {/* ================= PRODUCT DETAILS ================= */}

      <div
        className="
          flex flex-col flex-1
          min-w-0
          p-2
          sm:p-3
          md:p-4
        "
      >

        {/* BRAND */}

        <p
          className="
            text-[9px]
            sm:text-[10px]
            md:text-xs
            uppercase
            tracking-wider
            text-green-600
            font-bold
            mb-1
            truncate
          "
        >
          {product?.brand || "ECART"}
        </p>

        {/* PRODUCT NAME */}

        <h3
          onClick={handleProductClick}
          title={product?.productName}
          className="
            text-xs
            sm:text-sm
            md:text-base
            font-semibold
            text-gray-900
            line-clamp-2
            wrap-break-words
            cursor-pointer
            hover:text-green-600
            transition-colors
            min-h-10
          "
        >
          {product?.productName || "Unnamed Product"}
        </h3>

        {/* DESCRIPTION */}

        <p
          className="
            text-[10px]
            sm:text-xs
            text-gray-500
            mt-1
            line-clamp-2
            wrap-break-words
            min-h-8
          "
        >
          {product?.productDesc ||
            "Explore this product at ECART."}
        </p>

        {/* PRICE */}

        <div className="mt-2 sm:mt-3">

          <p className="text-[9px] sm:text-[10px] text-gray-400">
            Price
          </p>

          <h2
            className="
              text-sm
              sm:text-lg
              md:text-xl
              font-bold
              text-gray-900
              wrap-break-words
            "
          >
            {formattedPrice}
          </h2>

        </div>

        {/* ADD TO CART */}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={loading}
          className="
            w-full
            mt-auto
            pt-2
            sm:pt-3
          "
        >
          <span
            className="
              w-full
              min-h-9
              sm:min-h-10
              flex items-center justify-center
              gap-1
              sm:gap-2
              px-1
              sm:px-3
              py-2
              bg-green-600
              text-white
              rounded-lg
              text-[10px]
              sm:text-xs
              md:text-sm
              font-semibold
              hover:bg-green-700
              active:scale-95
              transition-all
              disabled:opacity-60
              disabled:cursor-not-allowed
            "
          >
            {loading ? (
              <>
                <Loader2
                  size={15}
                  className="animate-spin shrink-0"
                />
                Adding...
              </>
            ) : (
              <>
                <ShoppingCart
                  size={15}
                  className="shrink-0"
                />
                Add to Cart
              </>
            )}
          </span>
        </button>

      </div>
    </article>
  );
};

export default ProductCard;
