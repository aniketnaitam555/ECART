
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

  // SAFELY READ PRICE
  const rawPrice = product?.productPrice;

  const price =
    rawPrice !== null && rawPrice !== undefined && rawPrice !== ""
      ? Number(rawPrice)
      : NaN;

  const validPrice = Number.isFinite(price);

  const formattedPrice = validPrice
    ? `₹${price.toLocaleString("en-IN")}`
    : "Price unavailable";

  const totalPrice = validPrice
    ? `₹${(price * quantity).toLocaleString("en-IN")}`
    : "Price unavailable";
    // DEBUG - CHECK PRODUCT DATA
console.log("Product received:", product);
console.log("Product price:", product?.productPrice);

  return (
    <div className="flex flex-col justify-center px-2 sm:px-4">

      {/* CATEGORY */}
      <span className="inline-flex w-fit bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-sm font-semibold">
        {product?.category || "General"}
      </span>

      {/* BRAND */}
      <p className="text-sm uppercase tracking-widest text-green-600 font-bold mt-5">
        {product?.brand || "ECART"}
      </p>

      {/* PRODUCT NAME */}
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-snug mt-3">
        {product?.productName || "Product Name"}
      </h1>

      {/* PRODUCT PRICE */}
      <div className="mt-6">
        <p className="text-sm text-gray-500 mb-1">
          Price
        </p>

        <h2 className="text-3xl font-bold text-green-600">
          {formattedPrice}
        </h2>
      </div>

      {/* DESCRIPTION */}
      <div className="mt-7">
        <h3 className="text-lg font-semibold text-gray-900">
          Product Description
        </h3>

        <p className="text-gray-600 leading-7 mt-3 break-words">
          {product?.productDesc || "No product description available."}
        </p>
      </div>

      {/* QUANTITY */}
      <div className="mt-8">
        <p className="font-semibold text-gray-700 mb-3">
          Quantity
        </p>

        <div className="flex items-center gap-3">

          {/* MINUS */}
          <button
            type="button"
            onClick={() =>
              setQuantity((prev) => Math.max(1, Number(prev) - 1))
            }
            disabled={quantity <= 1}
            className="h-11 w-11 flex items-center justify-center rounded-lg border border-gray-300 text-gray-900 hover:bg-gray-100 disabled:opacity-40 transition"
          >
            <Minus size={18} />
          </button>

          {/* QUANTITY NUMBER */}
          <div className="h-11 w-14 flex items-center justify-center border border-gray-200 rounded-lg bg-white">
            <span className="text-lg font-bold text-gray-900">
              {quantity}
            </span>
          </div>

          {/* PLUS */}
          <button
            type="button"
            onClick={() => setQuantity((prev) => Number(prev) + 1)}
            className="h-11 w-11 flex items-center justify-center rounded-lg border border-gray-300 text-gray-900 hover:bg-gray-100 transition"
          >
            <Plus size={18} />
          </button>

        </div>
      </div>

      {/* TOTAL PRICE */}
      <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-sm text-gray-500">
          Total Price ({quantity} item{quantity > 1 ? "s" : ""})
        </p>

        <p className="text-2xl font-bold text-gray-900 mt-1">
          {totalPrice}
        </p>
      </div>

      {/* ADD TO CART */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={cartLoading}
        className="mt-6 w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-semibold transition-all active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {cartLoading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Adding to Cart...
          </>
        ) : (
          <>
            <ShoppingCart size={20} />
            Add to Cart
          </>
        )}
      </button>

    </div>
      
  );
};

export default ProductDesc;
