
import React from "react";

import {
  ShoppingCart,
  Plus,
  Minus,
  Loader2,
} from "lucide-react";

const ProductDesc = ({
  product,
  quantity,
  setQuantity,
  handleAddToCart,
  cartLoading = false,
}) => {
  const rawPrice = product?.productPrice;

  const price =
    rawPrice !== null &&
    rawPrice !== undefined &&
    rawPrice !== ""
      ? Number(rawPrice)
      : NaN;

  const validPrice = Number.isFinite(price);

  const formattedPrice = validPrice
    ? `₹${price.toLocaleString("en-IN")}`
    : "Price unavailable";

  const totalPrice = validPrice
    ? `₹${(price * quantity).toLocaleString("en-IN")}`
    : "Price unavailable";

  return (
    <div className="
      w-full
      min-w-0
      flex flex-col
      justify-start
      px-1 sm:px-2 lg:px-3
      overflow-hidden
    ">

      {/* CATEGORY */}
      <div>
        <span className="
          inline-flex
          max-w-full
          bg-green-100
          text-green-700
          px-3 sm:px-4
          py-1.5
          rounded-full
          text-xs sm:text-sm
          font-semibold
          wrap-break-words
        ">
          {product?.category || "General"}
        </span>
      </div>

      {/* BRAND */}
      <p className="
        text-xs sm:text-sm
        uppercase
        tracking-wider sm:tracking-widest
        text-green-600
        font-bold
        mt-3 sm:mt-4
        wrap-break-words
      ">
        {product?.brand || "ECART"}
      </p>

      {/* PRODUCT NAME */}
      <h1 className="
        w-full
        min-w-0
        text-xl
        sm:text-2xl
        lg:text-2xl
        xl:text-3xl
        font-bold
        text-gray-900
        leading-snug
        mt-2 sm:mt-3
        wrap-break-words
        wrap:anywhere
      ">
        {product?.productName || "Product Name"}
      </h1>

      {/* PRODUCT PRICE */}
      <div className="mt-4 sm:mt-5 lg:mt-6">

        <p className="text-xs sm:text-sm text-gray-500 mb-1">
          Price
        </p>

        <h2 className="
          text-2xl
          sm:text-3xl
          font-bold
          text-green-600
          wrap-break-words
        ">
          {formattedPrice}
        </h2>

      </div>

      {/* DESCRIPTION */}
      <div className="mt-5 sm:mt-6 lg:mt-7 min-w-0">

        <h3 className="text-base sm:text-lg font-semibold text-gray-900">
          Product Description
        </h3>

        <p className="
          text-xs
          sm:text-sm
          text-gray-600
          leading-relaxed
          sm:leading-7
          mt-2 sm:mt-3
          wrap-break-words
          wrap:anywhere
        ">
          {product?.productDesc || "No product description available."}
        </p>

      </div>

      {/* QUANTITY */}
      <div className="mt-5 sm:mt-7 lg:mt-8">

        <p className="text-sm font-semibold text-gray-700 mb-3">
          Quantity
        </p>

        <div className="flex items-center gap-2 sm:gap-3">

          {/* MINUS */}
          <button
            type="button"
            onClick={() =>
              setQuantity((prev) =>
                Math.max(1, Number(prev) - 1)
              )
            }
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="
              h-10 w-10 sm:h-11 sm:w-11
              flex items-center justify-center
              rounded-lg
              border border-gray-300
              text-gray-900
              hover:bg-gray-100
              disabled:opacity-40
              transition
            "
          >
            <Minus size={18} />
          </button>

          {/* QUANTITY NUMBER */}
          <div className="
            h-10 w-12 sm:h-11 sm:w-14
            flex items-center justify-center
            border border-gray-200
            rounded-lg
            bg-white
          ">
            <span className="text-base sm:text-lg font-bold text-gray-900">
              {quantity}
            </span>
          </div>

          {/* PLUS */}
          <button
            type="button"
            onClick={() =>
              setQuantity((prev) => Number(prev) + 1)
            }
            aria-label="Increase quantity"
            className="
              h-10 w-10 sm:h-11 sm:w-11
              flex items-center justify-center
              rounded-lg
              border border-gray-300
              text-gray-900
              hover:bg-gray-100
              transition
            "
          >
            <Plus size={18} />
          </button>

        </div>
      </div>

      {/* TOTAL PRICE */}
      <div className="
        mt-5 sm:mt-6
        p-3 sm:p-4
        bg-gray-50
        rounded-xl
        border border-gray-100
      ">

        <p className="text-xs sm:text-sm text-gray-500">
          Total Price ({quantity} item{quantity > 1 ? "s" : ""})
        </p>

        <p className="
          text-xl sm:text-2xl
          font-bold
          text-gray-900
          mt-1
          wrap-break-words
        ">
          {totalPrice}
        </p>

      </div>

      {/* ADD TO CART */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={cartLoading}
        className="
          mt-4 sm:mt-6
          w-full
          min-w-0
          flex items-center justify-center gap-2
          bg-green-600
          hover:bg-green-700
          text-white
          py-3 sm:py-3.5
          px-3
          rounded-xl
          text-sm sm:text-base
          font-semibold
          transition-all
          active:scale-95
          disabled:opacity-60
          disabled:cursor-not-allowed
        "
      >
        {cartLoading ? (
          <>
            <Loader2 size={19} className="animate-spin shrink-0" />
            <span>Adding to Cart...</span>
          </>
        ) : (
          <>
            <ShoppingCart size={19} className="shrink-0" />
            <span>Add to Cart</span>
          </>
        )}
      </button>

    </div>
  );
};

export default ProductDesc;
